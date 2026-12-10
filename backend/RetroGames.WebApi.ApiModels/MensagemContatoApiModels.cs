namespace RetroGames.WebApi.ApiModels;

public sealed class AlterarStatusMensagemContatoRequestApiModel
{
    public bool Respondida { get; set; }
}

public sealed class MensagemContatoAdminResponseApiModel
{
    public int Id { get; set; }
    public string Mensagem { get; set; } = string.Empty;
    public DateTime DataEnvio { get; set; }
    public bool Respondida { get; set; }
    public string NomeUsuario { get; set; } = string.Empty;
    public string EmailUsuario { get; set; } = string.Empty;
}
