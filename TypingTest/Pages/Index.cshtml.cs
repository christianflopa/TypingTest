using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Mvc.RazorPages;
using TypingTest.Services;

namespace TypingTest.Pages;

public class IndexModel : PageModel
{
    private readonly WordService _wordService;
    private List<string>? _cachedWords;

    public IndexModel(WordService wordService)
    {
        _wordService = wordService;
    }

    public void OnGet()
    {
        if (_cachedWords == null)
        {
            _cachedWords = _wordService.GetRandomWords(200);
        }
    }

    public IActionResult OnGetWords()
    {
        if (_cachedWords == null)
        {
            _cachedWords = _wordService.GetRandomWords(200);
        }
        return new JsonResult(new { words = _cachedWords });
    }
}
