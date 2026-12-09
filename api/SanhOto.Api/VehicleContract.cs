using System.Globalization;
using System.Text;
using System.Text.Json;
using System.Text.RegularExpressions;

static partial class VehicleContract
{
    public static readonly IReadOnlyDictionary<string, (string Reason, string ReplacementId)> LegacyIds =
        new Dictionary<string, (string, string)>(StringComparer.Ordinal)
        {
            ["mazda-3-premium-2025"] = ("model_year_unverified", "mazda3-sedan-15l-premium-vn-01"),
            ["mazda-cx5-signature-2025"] = ("configuration_changed", "mazda-cx5-20l-luxury-vn-01"),
            ["kia-carnival-signature-2025"] = ("model_year_unverified", "kia-new-carnival-22d-signature-7s-vn-01"),
            ["vinfast-vf8-plus-2025"] = ("configuration_changed", "vinfast-vf8-the-he-moi-comfort-vn-01")
        };

    [GeneratedRegex(@"\A[a-z0-9]+(?:-[a-z0-9]+)*\z", RegexOptions.CultureInvariant)]
    public static partial Regex IdPattern();

    public static string SearchKey(string input)
    {
        var key = new StringBuilder();
        foreach (var rune in input.ToLowerInvariant().Normalize(NormalizationForm.FormD).EnumerateRunes())
        {
            if (Rune.GetUnicodeCategory(rune) is UnicodeCategory.NonSpacingMark
                or UnicodeCategory.SpacingCombiningMark or UnicodeCategory.EnclosingMark
                || Rune.IsWhiteSpace(rune) || rune.Value == '-')
                continue;

            key.Append(rune.Value == 'đ' ? "d" : rune.ToString());
        }

        return key.ToString().Normalize();
    }

    public static Dictionary<string, object?> Summary(JsonElement document, bool includeSpecifications = false)
    {
        var result = Select(document, "id", "market", "make", "model", "version", "group", "modelYear", "price");
        result["image"] = document.GetProperty("image").GetProperty("asset");

        var references = new HashSet<string>(StringComparer.Ordinal);
        AddReferences(document.GetProperty("modelYear"), references);
        AddReferences(document.GetProperty("price"), references);
        if (includeSpecifications)
        {
            var specs = document.GetProperty("specifications");
            result["specifications"] = specs;
            foreach (var spec in specs.EnumerateObject())
                AddReferences(spec.Value, references);
        }

        var sources = document.GetProperty("sources");
        result["sources"] = references.ToDictionary(id => id, id => sources.GetProperty(id), StringComparer.Ordinal);
        return result;
    }

    public static Dictionary<string, object?> Detail(JsonElement document)
    {
        var result = Select(document, "id", "market", "make", "model", "version", "group", "modelYear", "price",
            "configuration", "identitySourceIds", "specifications", "issues", "sources");
        result["productionYear"] = document.TryGetProperty("productionYear", out var year) ? year : null;
        var image = document.GetProperty("image");
        result["image"] = image.GetProperty("asset");
        result["imageEvidence"] = Select(image, "rightsStatus", "sourceIds", "note");
        return result;
    }

    private static Dictionary<string, object?> Select(JsonElement document, params string[] fields) =>
        fields.ToDictionary(field => field, field => (object?)document.GetProperty(field), StringComparer.Ordinal);

    private static void AddReferences(JsonElement value, HashSet<string> references)
    {
        foreach (var id in value.GetProperty("sourceIds").EnumerateArray())
            references.Add(id.GetString()!);
    }
}
