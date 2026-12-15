/**
 * Mesma regra de e-mail usada pela API (techpath-backend/src/common/validation.ts):
 * usuario@dominio.tld, com final (TLD) de pelo menos 2 letras.
 * Recusa, por exemplo, "nome@gmai" e "nome@gmail.c".
 */
const EMAIL_REGEX =
  /^([A-Za-z0-9._%+-]{1,64})@((?:[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?\.)+[A-Za-z]{2,63})$/;

export const MENSAGEM_EMAIL_INVALIDO = 'Informe um e-mail válido, por exemplo nome@dominio.com.';

export function emailValido(valor: string): boolean {
  if (valor.length > 254) return false;
  const partes = EMAIL_REGEX.exec(valor);
  if (!partes) return false;
  const local = partes[1];
  return !local.startsWith('.') && !local.endsWith('.') && !local.includes('..');
}
