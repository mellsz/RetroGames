namespace RetroGames.Services;

public interface IMensagemContatoService
{
    Task EnviarAsync(string mensagem);

    Task<List<MensagemContatoAdminServiceModel>> ListarAsync();

    Task AlterarStatusAsync(int id, bool respondida);

    Task ExcluirAsync(int id);
}
