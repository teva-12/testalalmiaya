namespace alealamia.Application.Interfaces.Services
{
    /// <summary>Builds the links that e-mails point to (the web application lives on another host than the API).</summary>
    public interface IAppLinks
    {
        string PasswordReset(string email, string token);
    }
}
