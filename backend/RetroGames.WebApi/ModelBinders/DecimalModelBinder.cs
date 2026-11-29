using System.Globalization;
using Microsoft.AspNetCore.Mvc.ModelBinding;

namespace RetroGames.WebApi.ModelBinders;

/// <summary>
/// Lê valores monetários dos formulários aceitando os formatos brasileiro e
/// invariável sem deixar a cultura do processo transformar a vírgula em milhar.
/// </summary>
public sealed class DecimalModelBinderProvider : IModelBinderProvider
{
    public IModelBinder? GetBinder(ModelBinderProviderContext context)
    {
        var tipo = Nullable.GetUnderlyingType(context.Metadata.ModelType) ?? context.Metadata.ModelType;
        return tipo == typeof(decimal) ? new DecimalModelBinder() : null;
    }
}

public sealed class DecimalModelBinder : IModelBinder
{
    public Task BindModelAsync(ModelBindingContext bindingContext)
    {
        ArgumentNullException.ThrowIfNull(bindingContext);

        var resultado = bindingContext.ValueProvider.GetValue(bindingContext.ModelName);
        if (resultado == ValueProviderResult.None)
        {
            return Task.CompletedTask;
        }

        bindingContext.ModelState.SetModelValue(bindingContext.ModelName, resultado);
        var texto = resultado.FirstValue?.Trim();

        if (string.IsNullOrWhiteSpace(texto))
        {
            bindingContext.ModelState.TryAddModelError(bindingContext.ModelName, "Informe um valor decimal válido.");
            return Task.CompletedTask;
        }

        if (TentarConverter(texto, out var valor))
        {
            bindingContext.Result = ModelBindingResult.Success(valor);
        }
        else
        {
            bindingContext.ModelState.TryAddModelError(bindingContext.ModelName, "Informe um valor decimal válido.");
        }

        return Task.CompletedTask;
    }

    private static bool TentarConverter(string texto, out decimal valor)
    {
        var ultimoPonto = texto.LastIndexOf('.');
        var ultimaVirgula = texto.LastIndexOf(',');

        // Quando os dois separadores aparecem, o último é o separador decimal.
        // Assim 1.234,56 e 1,234.56 resultam no mesmo valor.
        if (ultimoPonto >= 0 && ultimaVirgula >= 0)
        {
            texto = ultimaVirgula > ultimoPonto
                ? texto.Replace(".", string.Empty).Replace(',', '.')
                : texto.Replace(",", string.Empty);
        }
        else if (ultimaVirgula >= 0)
        {
            texto = texto.Replace(',', '.');
        }

        return decimal.TryParse(
            texto,
            NumberStyles.AllowLeadingSign | NumberStyles.AllowDecimalPoint,
            CultureInfo.InvariantCulture,
            out valor);
    }
}
