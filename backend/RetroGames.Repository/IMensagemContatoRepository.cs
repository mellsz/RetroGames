using RetroGames.Model.Model;

namespace RetroGames.Repository;

public interface IMensagemContatoRepository
{
    Task<int> InserirAsync(MensagemContato mensagemContato);

    Task<List<MensagemContato>> ListarAsync();

    Task<MensagemContato?> BuscarPorIdAsync(int id);

    Task AlterarStatusAsync(int id, bool respondida);

    Task ExcluirAsync(int id);
}
