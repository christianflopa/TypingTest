namespace TypingTest.Models;

public class TypingTestModel
{
    public List<string> Words { get; set; } = new();
    public int CurrentWordIndex { get; set; } = 0;
    public int CurrentCharIndex { get; set; } = 0;
    public int TimeRemaining { get; set; } = 60;
    public bool IsRunning { get; set; } = false;
    public bool IsFinished { get; set; } = false;
    public int CorrectWords { get; set; } = 0;
    public int IncorrectWords { get; set; } = 0;
    public int TotalKeystrokes { get; set; } = 0;
    public int CorrectKeystrokes { get; set; } = 0;
    public int WPM { get; set; } = 0;
    public double Accuracy { get; set; } = 100.0;

    public string CurrentWord => CurrentWordIndex < Words.Count ? Words[CurrentWordIndex] : "";

    public void CalculateMetrics(double elapsedMinutes)
    {
        if (elapsedMinutes > 0)
        {
            WPM = (int)(CorrectKeystrokes / 5.0 / elapsedMinutes);
        }

        if (TotalKeystrokes > 0)
        {
            Accuracy = Math.Round((double)CorrectKeystrokes / TotalKeystrokes * 100, 1);
        }
    }
}
