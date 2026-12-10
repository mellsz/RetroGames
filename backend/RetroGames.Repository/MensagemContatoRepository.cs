using MySqlConnector;
using RetroGames.Model.Model;

namespace RetroGames.Repository;

public sealed class MensagemContatoRepository : RepositoryBase, IMensagemContatoRepository
{
    public MensagemContatoRepository(RepositoryConfig config)
        : base(config)
    {
    }

    public async Task<int> InserirAsync(MensagemContato mensagemContato)
    {
        ArgumentNullException.ThrowIfNull(mensagemContato);

        const string sql = """
            INSERT INTO tb_mensagem_contato (ds_mensagem, dt_envio, co_usuario)
            VALUES (@mensagem, @dataEnvio, @idUsuario);
            """;

        await using var conexao = await AbrirConexaoAsync();
        await using var comando = CriarComando(conexao, sql);
        AdicionarParametro(comando, "@mensagem", mensagemContato.Mensagem);
        AdicionarParametro(comando, "@dataEnvio", mensagemContato.DataEnvio);
        AdicionarParametro(comando, "@idUsuario", mensagemContato.IdUsuario);

        await ExecutarGravacaoAsync(comando);
        return checked((int)comando.LastInsertedId);
    }

    public async Task<List<MensagemContato>> ListarAsync()
    {
        const string sql = """
            SELECT co_seq_mensagem_contato, ds_mensagem, dt_envio, co_usuario, st_respondida
            FROM tb_mensagem_contato
            ORDER BY dt_envio DESC, co_seq_mensagem_contato DESC;
            """;

        await using var conexao = await AbrirConexaoAsync();
        await using var comando = CriarComando(conexao, sql);
        await using var leitor = await comando.ExecuteReaderAsync();

        var mensagens = new List<MensagemContato>();
        while (await leitor.ReadAsync()) mensagens.Add(Mapear(leitor));
        return mensagens;
    }

    public async Task<MensagemContato?> BuscarPorIdAsync(int id)
    {
        const string sql = """
            SELECT co_seq_mensagem_contato, ds_mensagem, dt_envio, co_usuario, st_respondida
            FROM tb_mensagem_contato
            WHERE co_seq_mensagem_contato = @id;
            """;

        await using var conexao = await AbrirConexaoAsync();
        await using var comando = CriarComando(conexao, sql);
        AdicionarParametro(comando, "@id", id);
        await using var leitor = await comando.ExecuteReaderAsync();
        return await leitor.ReadAsync() ? Mapear(leitor) : null;
    }

    public async Task AlterarStatusAsync(int id, bool respondida)
    {
        const string sql = """
            UPDATE tb_mensagem_contato
            SET st_respondida = @respondida
            WHERE co_seq_mensagem_contato = @id;
            """;

        await using var conexao = await AbrirConexaoAsync();
        await using var comando = CriarComando(conexao, sql);
        AdicionarParametro(comando, "@respondida", respondida);
        AdicionarParametro(comando, "@id", id);
        await ExecutarGravacaoAsync(comando);
    }

    public async Task ExcluirAsync(int id)
    {
        const string sql = """
            DELETE FROM tb_mensagem_contato
            WHERE co_seq_mensagem_contato = @id;
            """;

        await using var conexao = await AbrirConexaoAsync();
        await using var comando = CriarComando(conexao, sql);
        AdicionarParametro(comando, "@id", id);
        await ExecutarGravacaoAsync(comando);
    }

    private static MensagemContato Mapear(MySqlDataReader leitor) => new()
    {
        Id = leitor.GetInt32("co_seq_mensagem_contato"),
        Mensagem = leitor.GetString("ds_mensagem"),
        DataEnvio = leitor.GetDateTime("dt_envio"),
        IdUsuario = leitor.GetInt32("co_usuario"),
        Respondida = leitor.GetBoolean("st_respondida"),
    };
}
