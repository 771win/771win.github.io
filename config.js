/*
 * Configuracao do site da Tropa dos Manda Chuva.
 * Edite apenas os valores abaixo. Deixe uma string vazia ("") para ocultar
 * automaticamente o cartao correspondente (ex.: affiliate).
 */
window.SITE_CONFIG = {
  instagram: "https://www.instagram.com/famosinhoescalado9/",
  instagramHandle: "@famosinhoescalado9",
  tiktok: "https://www.tiktok.com/@famosinhoescalado",
  tiktokHandle: "@famosinhoescalado",
  affiliate: "https://bbb5005.com/?pid=4131678945&fromPage=AGENCY_ONE",
  affiliateTag: "Acesso indicado",
  affiliateLabel: "Acessar plataforma",
  affiliateDesc: "Link de afiliado identificado · joga com responsabilidade",
};

// Falha fechada: sem URL HTTPS válida, nenhum destino anterior é reutilizado.
(function (config) {
  try {
    var url = new URL(config.affiliate.trim());
    if (url.protocol !== "https:" || url.username || url.password) throw new Error();
    config.affiliate = url.href;
  } catch (_) {
    config.affiliate = "";
  }
})(window.SITE_CONFIG);
