export function validateCredentials(email: string, password: string): string | null {
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) return "Introduce una dirección de correo válida.";
  if (password.length < 8) return "La contraseña debe tener al menos 8 caracteres.";
  return null;
}
