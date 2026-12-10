using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using RetroGames.Services;
using RetroGames.WebApi.ApiModels;
using RetroGames.WebApi.Configuration;

namespace RetroGames.WebApi.Controllers;

[ApiController]
[Route("api/[controller]")]
public sealed class MensagemContatoController : ControllerBase
{
    private readonly IMensagemContatoService _service;

    public MensagemContatoController(IMensagemContatoService service)
    {
        _service = service ?? throw new ArgumentNullException(nameof(service));
    }

    [HttpPost]
    public async Task<ActionResult<RetroGamesResponseApiModel>> Enviar(
        [FromBody] EnviarMensagemContatoRequestApiModel? request)
    {
        await _service.EnviarAsync(request!.Mensagem);

        return StatusCode(StatusCodes.Status201Created, new RetroGamesResponseApiModel
        {
            ResponseCode = ResponseCodes.SUCESSO,
        });
    }

    [HttpGet]
    [Authorize(Policy = Politicas.Administrador)]
    public async Task<ActionResult<RetroGamesResponseApiModel<List<MensagemContatoAdminResponseApiModel>>>> Listar()
        => Ok(new RetroGamesResponseApiModel<List<MensagemContatoAdminResponseApiModel>>
        {
            ResponseCode = ResponseCodes.SUCESSO,
            Data = (await _service.ListarAsync()).Select(mensagem => new MensagemContatoAdminResponseApiModel
            {
                Id = mensagem.Id,
                Mensagem = mensagem.Mensagem,
                DataEnvio = mensagem.DataEnvio,
                Respondida = mensagem.Respondida,
                NomeUsuario = mensagem.NomeUsuario,
                EmailUsuario = mensagem.EmailUsuario,
            }).ToList(),
        });

    [HttpPut("{id:int}/status")]
    [Authorize(Policy = Politicas.Administrador)]
    public async Task<ActionResult<RetroGamesResponseApiModel>> AlterarStatus(
        int id,
        [FromBody] AlterarStatusMensagemContatoRequestApiModel request)
    {
        await _service.AlterarStatusAsync(id, request.Respondida);
        return Ok(new RetroGamesResponseApiModel { ResponseCode = ResponseCodes.SUCESSO });
    }

    [HttpDelete("{id:int}")]
    [Authorize(Policy = Politicas.Administrador)]
    public async Task<ActionResult<RetroGamesResponseApiModel>> Excluir(int id)
    {
        await _service.ExcluirAsync(id);
        return Ok(new RetroGamesResponseApiModel { ResponseCode = ResponseCodes.SUCESSO });
    }
}
