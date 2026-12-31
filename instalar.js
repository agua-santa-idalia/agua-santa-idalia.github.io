// Botón "Instalar app" para las apps de Santa Idalia (cliente, distribuidor y panel).
(() => {
  const ua = navigator.userAgent;
  if (matchMedia('(display-mode: standalone)').matches || navigator.standalone === true) return;
  const pag = location.pathname.split('/').pop() || 'index.html';
  const nombre = { 'distribuidor.html': 'Distribuidores', 'panel.html': 'Panel SI' }[pag] || 'Santa Idalia';
  const ios = /iphone|ipad|ipod/i.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
  const android = /Android/i.test(ua);
  const dentro = /FBAN|FBAV|Instagram|TikTok|musical_ly|; wv\)/i.test(ua); // navegador interno de otra app
  const clave = 'si_inst_' + pag;
  let cerrado = 0; try { cerrado = +localStorage.getItem(clave) || 0; } catch (e) {}
  let dp = null, barra = null, listo = false;

  const css = `
.ia-b{display:flex;align-items:center;gap:10px;background:#fff;color:#0b1a2e;padding:10px 6px 10px 12px;border-bottom:1px solid #d9e4f1;font:600 15px/1.3 Poppins,system-ui,sans-serif;position:relative;z-index:5}
.ia-b img,.ia-h img{border-radius:22%;flex:none;background:#06285c}
.ia-b span{flex:1;min-width:0}
.ia-b button,.ia-h button{font:700 15px/1.2 Poppins,system-ui,sans-serif;cursor:pointer;border:0;border-radius:12px;min-height:44px}
.ia-ok{background:#0f7a48;color:#fff;padding:0 16px;white-space:nowrap}
.ia-b .ia-x{background:transparent;color:#5a6b80;font-size:22px;min-width:44px}
.ia-f{position:fixed;inset:0;z-index:9999;background:rgba(6,40,92,.6);display:flex;align-items:flex-end;justify-content:center}
.ia-h{background:#fff;color:#0b1a2e;width:100%;max-width:480px;max-height:92%;overflow:auto;border-radius:22px 22px 0 0;padding:20px 20px calc(20px + env(safe-area-inset-bottom));font:16px/1.4 Poppins,system-ui,sans-serif}
.ia-t{display:flex;align-items:center;gap:12px;font-weight:700;font-size:19px;margin-bottom:6px}
.ia-h ol{list-style:none;margin:0;padding:0;counter-reset:p}
.ia-h li{counter-increment:p;display:flex;gap:12px;align-items:center;padding:12px 0;border-bottom:1px solid #e6edf6}
.ia-h li::before{content:counter(p);flex:none;width:34px;height:34px;border-radius:50%;background:#0f7a48;color:#fff;font-weight:700;display:flex;align-items:center;justify-content:center}
.ia-h li>div{flex:1}
.ia-h small{display:block;color:#5a6b80;font-size:14px}
.ia-h svg{flex:none;color:#0a7aff}
.ia-h .ia-ok{width:100%;min-height:50px;margin-top:16px}`;
  const s = (d, w) => '<svg width="' + (w || 34) + '" height="' + (w || 34) + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + d + '</svg>';
  const COMP = s('<path d="M12 3v12M8 7l4-4 4 4"/><path d="M8 10H6v11h12V10h-2"/>');
  const MAS = s('<rect x="4" y="4" width="16" height="16" rx="4"/><path d="M12 8v8M8 12h8"/>');
  const PTS = s('<g fill="currentColor"><circle cx="12" cy="5" r="1.4"/><circle cx="12" cy="12" r="1.4"/><circle cx="12" cy="19" r="1.4"/></g>');
  const OK = s('<path d="M5 13l4 4L19 7"/>');
  const paso = (t, d, i) => '<li><div><b>' + t + '</b>' + (d ? '<small>' + d + '</small>' : '') + '</div>' + (i || '') + '</li>';

  const icono = async () => {
    try { return (await (await fetch(document.querySelector('link[rel=manifest]').href)).json()).icons[0].src; } catch (e) { return ''; }
  };
  let ic = '';

  function hoja(titulo, pasos) {
    const f = document.createElement('div'); f.className = 'ia-f';
    f.innerHTML = '<div class="ia-h" role="dialog" aria-modal="true" aria-label="' + titulo + '"><div class="ia-t"><img width="52" height="52" alt=""><span>' + titulo + '</span></div>' + (pasos ? '<ol>' + pasos + '</ol>' : '') + '<button type="button" class="ia-ok">Entendido</button></div>';
    if (ic) f.querySelector('img').src = ic;
    f.onclick = e => { if (e.target === f || e.target.closest('.ia-ok')) f.remove(); };
    document.body.append(f); f.querySelector('.ia-ok').focus({ preventScroll: true });
  }

  function guia() {
    if (ios) {
      if (dentro) return hoja('Ábrela primero en Safari', paso('Toca los tres puntos ••• o la brújula', 'Están en una esquina de esta pantalla') + paso('Elige «Abrir en Safari» o «Abrir en el navegador»') + paso('Vuelve a tocar «Instalar app»'));
      const cr = /CriOS|EdgiOS|FxiOS/.test(ua);
      return hoja('Agrégala en 3 toques',
        paso('Toca Compartir', cr ? 'En la barra de direcciones o en el menú' : 'Está abajo en la pantalla. Si no lo ves, toca primero los tres puntos •••', COMP)
        + paso('Toca «Agregar a Inicio»', 'Baja un poco en la lista. Si no sale, toca «Ver más»', MAS)
        + paso('Toca «Agregar»', 'Arriba a la derecha. ¡Listo!', OK));
    }
    hoja('Instálala desde el menú',
      paso('Toca los tres puntos', 'Arriba a la derecha, en Chrome', PTS)
      + paso('Toca «Instalar app»', 'También puede decir «Agregar a pantalla principal»', MAS)
      + paso('Toca «Instalar»', 'Si ya la instalaste, búscala en tu pantalla de inicio', OK));
  }

  async function instalar() {
    if (dp) { // Android: se abre la ventana de instalación del celular
      const p = dp; dp = null; p.prompt();
      try { await p.userChoice; } catch (e) {}
      return;
    }
    if (android && !dentro) { // Chrome a veces tarda un poco en avisar que se puede instalar
      const bt = barra.querySelector('.ia-ok'); bt.disabled = true; bt.textContent = 'Un momento…';
      for (let i = 0; i < 14 && !dp; i++) await new Promise(r => setTimeout(r, 250));
      bt.disabled = false; bt.textContent = 'Instalar app';
      if (dp) return instalar();
    }
    if (android && dentro) {
      location.href = 'intent://' + location.host + location.pathname + '#Intent;scheme=https;package=com.android.chrome;end';
      return;
    }
    guia();
  }

  async function mostrar() {
    if (barra || listo || Date.now() - cerrado < 2 * 864e5) return;
    barra = document.createElement('div'); barra.className = 'ia-b';
    barra.innerHTML = '<img width="44" height="44" alt=""><span>App ' + nombre + '</span><button type="button" class="ia-ok">Instalar app</button><button type="button" class="ia-x" aria-label="Cerrar">×</button>';
    barra.querySelector('.ia-ok').onclick = instalar;
    barra.querySelector('.ia-x').onclick = () => { barra.remove(); try { localStorage.setItem(clave, Date.now()); } catch (e) {} };
    document.body.prepend(barra);
    ic = await icono(); if (ic) barra.querySelector('img').src = ic;
  }

  addEventListener('beforeinstallprompt', e => { e.preventDefault(); dp = e; if (document.body) mostrar(); });
  addEventListener('appinstalled', () => { listo = true; dp = null; if (barra) barra.remove(); hoja('¡Listo! Búscala en tu pantalla de inicio', ''); });
  const inicio = () => { const st = document.createElement('style'); st.textContent = css; document.head.append(st); if (ios || android || dp) mostrar(); };
  if (document.readyState === 'loading') addEventListener('DOMContentLoaded', inicio); else inicio();
})();
