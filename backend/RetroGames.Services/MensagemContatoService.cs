using RetroGames.Model.Model;
using RetroGames.Repository;

namespace RetroGames.Services;

public sealed class MensagemContatoService : IMensagemContatoService
{
    private readonly IRepositorySet _repositorio;
    private readonly IUsuarioAtualService _usuarioAtual;

    public MensagemContatoService(IRepositorySet repositorio, IUsuarioAtualService usuarioAtual)
    {
        _repositorio = repositorio ?? throw new ArgumentNullException(nameof(repositorio));
        _usuarioAtual = usuarioAtual ?? throw new ArgumentNullException(nameof(usuarioAtual));
    }

    public async Task EnviarAsync(string mensagem)
    {
        var idUsuario = _usuarioAtual.IdUsuario;
        if (!_usuarioAtual.EstaLogado || !idUsuario.HasValue)
        {
            throw new BusinessRuleException(BusinessErrors.USUARIO_NAO_AUTENTICADO);
        }

        var mensagemContato = new MensagemContato
        {
            Mensagem = mensagem.Trim(),
            DataEnvio = DateTime.UtcNow,
            IdUsuario = idUsuario.Value,
        };

        mensagemContato.Id = await _repositorio.MensagemContato.InserirAsync(mensagemContato);
    }

    public async Task<List<MensagemContatoAdminServiceModel>> ListarAsync()
    {
        var mensagens = await _repositorio.MensagemContato.ListarAsync();
        var idsUsuarios = mensagens.Select(mensagem => mensagem.IdUsuario).Distinct();
        var usuarios = await Task.WhenAll(idsUsuarios.Select(id => _repositorio.Usuario.BuscarPorIdAsync(id)));
        var usuariosPorId = usuarios
            .Where(usuario => usuario is not null)
            .ToDictionary(usuario => usuario!.Id);

        return mensagens.Select(mensagem =>
        {
            usuariosPorId.TryGetValue(mensagem.IdUsuario, out var usuario);
            return new MensagemContatoAdminServiceModel
            {
                Id = mensagem.Id,
                Mensagem = mensagem.Mensagem,
                DataEnvio = mensagem.DataEnvio,
                Respondida = mensagem.Respondida,
                NomeUsuario = usuario?.Nome ?? "Conta indisponível",
                EmailUsuario = usuario?.Email ?? string.Empty,
            };
        }).ToList();
    }

    public async Task AlterarStatusAsync(int id, bool respondida)
    {
        await BuscarPorIdAsync(id);
        await _repositorio.MensagemContato.AlterarStatusAsync(id, respondida);
    }

    public async Task ExcluirAsync(int id)
    {
        await BuscarPorIdAsync(id);
        await _repositorio.MensagemContato.ExcluirAsync(id);
    }

    private async Task<MensagemContato> BuscarPorIdAsync(int id) =>
        await _repositorio.MensagemContato.BuscarPorIdAsync(id)
        ?? throw new BusinessRuleException(BusinessErrors.MENSAGEM_CONTATO_NAO_ENCONTRADA);
}
