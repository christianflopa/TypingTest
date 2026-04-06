namespace TypingTest.Services;

public class WordService
{
    private static readonly List<string> SpanishWords = new()
    {
        "de", "la", "que", "el", "en", "y", "a", "los", "del", "se",
        "las", "por", "un", "para", "con", "no", "una", "su", "al", "es",
        "lo", "como", "más", "pero", "sus", "le", "ya", "o", "este", "sí",
        "porque", "esta", "entre", "cuando", "muy", "sin", "sobre", "ser", "tiene", "también",
        "me", "hasta", "hay", "donde", "quien", "desde", "todo", "nos", "durante", "todos",
        "uno", "les", "ni", "contra", "otros", "ese", "eso", "ante", "ellos", "e",
        "esto", "mí", "antes", "algunos", "qué", "unos", "yo", "otro", "otras", "otra",
        "él", "tanto", "esa", "estos", "mucho", "quienes", "nada", "muchos", "cual", "poco",
        "ella", "estar", "estas", "algunas", "algo", "nosotros", "mi", "mis", "tú", "te",
        "ti", "tu", "tus", "ellas", "nosotras", "vosotros", "vosotras", "os", "mío", "mía",
        "míos", "mías", "tuyo", "tuya", "tuyos", "tuyas", "suyo", "suya", "suyos", "suyas",
        "nuestro", "nuestra", "nuestros", "nuestras", "vuestro", "vuestra", "vuestros", "vuestras",
        "esos", "esas", "estoy", "estás", "está", "estamos", "estáis", "están", "esté", "estés",
        "estemos", "estéis", "estén", "estaré", "estarás", "estará", "estaremos", "estaréis", "estarán",
        "había", "habías", "habíamos", "habíais", "habían", "habré", "habrás", "habrá", "habremos",
        "habréis", "habrán", "había", "habías", "habíamos", "habíais", "habían", "hube", "hubiste",
        "hubo", "hubimos", "hubisteis", "hubieron", "haya", "hayas", "hayamos", "hayáis", "hayan",
        "habré", "habrás", "habrá", "habremos", "habréis", "habrán", "habría", "habrías", "habríamos",
        "habríais", "habrían", "puedo", "puedes", "puede", "podemos", "podéis", "pueden", "pude",
        "pudiste", "pudo", "pudimos", "pudisteis", "pudieron", "hace", "haces", "hacemos", "hacéis",
        "hacen", "hice", "hiciste", "hizo", "hicimos", "hicisteis", "hicieron", "soy", "eres", "es",
        "somos", "sois", "son", "era", "eras", "éramos", "erais", "eran", "fui", "fuiste", "fue"
    };

    public List<string> GetRandomWords(int count = 200)
    {
        var random = new Random();
        var shuffled = SpanishWords.OrderBy(_ => random.Next()).ToList();
        
        var result = new List<string>();
        while (result.Count < count)
        {
            foreach (var word in shuffled)
            {
                if (result.Count >= count) break;
                result.Add(word);
            }
        }
        
        return result.Take(count).ToList();
    }
}
