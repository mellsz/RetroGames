using Microsoft.AspNetCore.Identity;
using Moq;
using RetroGames.Model.Constantes;
using RetroGames.Model.Model;
using RetroGames.Repository;
using RetroGames.Services;

namespace RetroGames.WebApi.UnitTests.Services;

public sealed class AutenticacaoServiceTests
{
    private readonly Mock<IRepositorySet> _repositorios = new();
    private readonly Mock<IUsuarioRepository> _usuarios = new();
    private readonly Mock<IPasswordHasher<Usuario>> _passwordHasher = new();

    private AutenticacaoService CriarService()
    {
        _repositorios.SetupGet(r => r.Usuario).Returns(_usuarios.Object);
        return new AutenticacaoService(_repositorios.Object, _passwordHasher.Object);
    }

    [Fact]
    public async Task Autenticar_CredenciaisValidas_RetornaUsuario()
    {
        var usuario = new Usuario { Id = 4, Email = "mell@retrogames.local", SenhaHash = "hash", Ativo = true };
        _usuarios.Setup(r => r.BuscarPorEmailAsync("mell@retrogames.local")).ReturnsAsync(usuario);
        _passwordHasher.Setup(r => r.VerifyHashedPassword(usuario, "hash", "segredo"))
            .Returns(PasswordVerificationResult.Success);

        var resultado = await CriarService().AutenticarAsync(" mell@retrogames.local ", "segredo");

        Assert.Same(usuario, resultado);
    }

    [Fact]
    public async Task Autenticar_UsuarioInativo_NaoConsultaSenha()
    {
        var usuario = new Usuario { Ativo = false, SenhaHash = "hash" };
        _usuarios.Setup(r => r.BuscarPorEmailAsync("mell@retrogames.local")).ReturnsAsync(usuario);

        var resultado = await CriarService().AutenticarAsync("mell@retrogames.local", "segredo");

        Assert.Null(resultado);
        _passwordHasher.Verify(r => r.VerifyHashedPassword(It.IsAny<Usuario>(), It.IsAny<string>(), It.IsAny<string>()), Times.Never);
    }

    [Fact]
    public async Task Autenticar_SenhaInvalida_RetornaNulo()
    {
        var usuario = new Usuario { Ativo = true, SenhaHash = "hash" };
        _usuarios.Setup(r => r.BuscarPorEmailAsync("mell@retrogames.local")).ReturnsAsync(usuario);
        _passwordHasher.Setup(r => r.VerifyHashedPassword(usuario, "hash", "incorreta"))
            .Returns(PasswordVerificationResult.Failed);

        var resultado = await CriarService().AutenticarAsync("mell@retrogames.local", "incorreta");

        Assert.Null(resultado);
    }

    [Fact]
    public async Task CadastrarCliente_EmailExistente_NaoGrava()
    {
        _usuarios.Setup(r => r.BuscarPorEmailAsync("mell@retrogames.local"))
            .ReturnsAsync(new Usuario { Id = 2 });

        var erro = await Assert.ThrowsAsync<BusinessRuleException>(() =>
            CriarService().CadastrarClienteAsync("Mell", " MELL@RETROGAMES.LOCAL ", "segredo"));

        Assert.Equal(106, erro.Erro.Code);
        _usuarios.Verify(r => r.InserirAsync(It.IsAny<Usuario>()), Times.Never);
    }

    [Fact]
    public async Task CadastrarCliente_Valido_NormalizaDadosEAplicaHash()
    {
        Usuario? salvo = null;
        _usuarios.Setup(r => r.BuscarPorEmailAsync("mell@retrogames.local")).ReturnsAsync((Usuario?)null);
        _passwordHasher.Setup(r => r.HashPassword(It.IsAny<Usuario>(), "segredo")).Returns("hash-gerado");
        _usuarios.Setup(r => r.InserirAsync(It.IsAny<Usuario>())).Callback<Usuario>(u => salvo = u).ReturnsAsync(9);

        var resultado = await CriarService().CadastrarClienteAsync(" Mell Dias ", " MELL@RETROGAMES.LOCAL ", "segredo");

        Assert.Equal(9, resultado.Id);
        Assert.NotNull(salvo);
        Assert.Equal("Mell Dias", salvo.Nome);
        Assert.Equal("mell@retrogames.local", salvo.Email);
        Assert.Equal("hash-gerado", salvo.SenhaHash);
        Assert.True(salvo.Ativo);
        Assert.Equal(PerfilIds.Cliente, salvo.IdPerfil);
    }

    [Fact]
    public async Task CadastrarCliente_DuplicidadeNoRepositorio_ConverteParaRegraDeNegocio()
    {
        _usuarios.Setup(r => r.BuscarPorEmailAsync(It.IsAny<string>())).ReturnsAsync((Usuario?)null);
        _passwordHasher.Setup(r => r.HashPassword(It.IsAny<Usuario>(), It.IsAny<string>())).Returns("hash");
        _usuarios.Setup(r => r.InserirAsync(It.IsAny<Usuario>()))
            .ThrowsAsync(new RegistroDuplicadoException(new InvalidOperationException("duplicado")));

        var erro = await Assert.ThrowsAsync<BusinessRuleException>(() =>
            CriarService().CadastrarClienteAsync("Mell", "mell@retrogames.local", "segredo"));

        Assert.Equal(106, erro.Erro.Code);
    }

    [Fact]
    public async Task GarantirAdministradorInicial_AdministradorExistente_NaoCriaOutro()
    {
        _usuarios.Setup(r => r.ExisteAdministradorAsync()).ReturnsAsync(true);

        await CriarService().GarantirAdministradorInicialAsync("admin@retrogames.local", "segredo");

        _usuarios.Verify(r => r.InserirAsync(It.IsAny<Usuario>()), Times.Never);
    }

    [Fact]
    public async Task GarantirAdministradorInicial_SemAdministrador_CriaPerfilAdministrador()
    {
        Usuario? salvo = null;
        _usuarios.Setup(r => r.ExisteAdministradorAsync()).ReturnsAsync(false);
        _passwordHasher.Setup(r => r.HashPassword(It.IsAny<Usuario>(), "segredo")).Returns("hash-admin");
        _usuarios.Setup(r => r.InserirAsync(It.IsAny<Usuario>())).Callback<Usuario>(u => salvo = u).ReturnsAsync(1);

        await CriarService().GarantirAdministradorInicialAsync(" admin@retrogames.local ", "segredo");

        Assert.NotNull(salvo);
        Assert.Equal("Administrador", salvo.Nome);
        Assert.Equal("admin@retrogames.local", salvo.Email);
        Assert.Equal(PerfilIds.Administrador, salvo.IdPerfil);
        Assert.Equal("hash-admin", salvo.SenhaHash);
    }
}
