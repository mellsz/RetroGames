const CHAVE_ATIVIDADES = 'retrogames.admin.atividades'
export const EVENTO_ATIVIDADE_ADMINISTRATIVA = 'retrogames:atividade-administrativa'
const LIMITE_ATIVIDADES = 3

export function listarAtividadesAdministrativas() {
  if (typeof window === 'undefined') return []
  try {
    const atividades = JSON.parse(window.localStorage.getItem(CHAVE_ATIVIDADES) ?? '[]')
    return Array.isArray(atividades) ? atividades.slice(0, LIMITE_ATIVIDADES) : []
  } catch {
    return []
  }
}

export function registrarAtividadeAdministrativa({ tipo, titulo, detalhe }) {
  if (typeof window === 'undefined') return
  const atividade = {
    id: `${Date.now()}-${Math.random().toString(16).slice(2)}`,
    tipo,
    titulo,
    detalhe,
    criadoEm: new Date().toISOString(),
  }
  const atividades = [atividade, ...listarAtividadesAdministrativas()].slice(0, LIMITE_ATIVIDADES)
  try {
    window.localStorage.setItem(CHAVE_ATIVIDADES, JSON.stringify(atividades))
    window.dispatchEvent(new CustomEvent(EVENTO_ATIVIDADE_ADMINISTRATIVA))
  } catch {
    // O histórico é apenas um apoio visual; a ação principal já foi concluída pela API.
  }
}

export function formatarTempoAtividade(data) {
  const criadoEm = new Date(data)
  const diferenca = Math.max(0, Date.now() - criadoEm.getTime())
  const minutos = Math.floor(diferenca / 60000)
  if (minutos < 1) return 'agora'
  if (minutos < 60) return `há ${minutos} min`
  const horas = Math.floor(minutos / 60)
  if (horas < 24) return `há ${horas} h`
  const dias = Math.floor(horas / 24)
  return `há ${dias} d`
}
