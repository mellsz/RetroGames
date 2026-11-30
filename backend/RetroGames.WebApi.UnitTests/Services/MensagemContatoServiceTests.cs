using Moq;
using RetroGames.Model.Model;
using RetroGames.Repository;
using RetroGames.Services;

namespace RetroGames.WebApi.UnitTests.Services;

public sealed class MensagemContatoServiceTests
{
    private readonly Mock<IRepositorySet> _repositorios = new();
    private readonly Mock<IMensagemContatoRepository> _mensagens = new();
    private readonly Mock<IUsuarioAtualService> _usuario = new();

    private MensagemContatoService CriarService()
    {
        _repositorios.SetupGet(r => r.MensagemContato).Returns(_mensagens.Object);
        return new MensagemContatoService(_repositorios.Object, _usuario.Object);
    }

    [Fact]
    public async Task Enviar_UsuarioNaoAutenticado_NaoGravaMensagem()
    {
        _usuario.SetupGet(r => r.EstaLogado).Returns(false);
        _usuario.SetupGet(r => r.IdUsuario).Returns((int?)null);

        var erro = await Assert.ThrowsAsync<BusinessRuleException>(() => CriarService().EnviarAsync("Preciso de ajuda"));

        Assert.Equal(114, erro.Erro.Code);
        _mensagens.Verify(r => r.InserirAsync(It.IsAny<MensagemContato>()), Times.Never);
    }

    [Fact]
    public async Task Enviar_UsuarioAutenticado_GravaMensagemNormalizada()
    {
        MensagemContato? salva = null;
        _usuario.SetupGet(r => r.EstaLogado).Returns(true);
        _usuario.SetupGet(r => r.IdUsuario).Returns(7);
        _mensagens.Setup(r => r.InserirAsync(It.IsAny<MensagemContato>()))
            .Callback<MensagemContato>(m => salva = m)
            .ReturnsAsync(12);

        await CriarService().EnviarAsync("  Quero saber sobre o jogo.  ");

        Assert.NotNull(salva);
        Assert.Equal(12, salva.Id);
        Assert.Equal(7, salva.IdUsuario);
        Assert.Equal("Quero saber sobre o jogo.", salva.Mensagem);
        Assert.InRange(salva.DataEnvio, DateTime.UtcNow.AddMinutes(-1), DateTime.UtcNow.AddMinutes(1));
    }
}
