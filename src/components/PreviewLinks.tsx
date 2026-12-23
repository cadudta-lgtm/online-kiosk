/**
 * Só na prévia do cliente dentro do Kiosk (/preview/<token>/kiosk). Início, busca e categorias continuam na prévia, com os anúncios dele;
 * o resto do site público abre em outra aba. Salvar favorito fica desligado. É um script no HTML para valer antes de o React carregar.
 */
const SCRIPT = `(function(){
var base=(location.pathname.match(/^\\/preview\\/[^/]+\\/kiosk/)||[])[0];if(!base)return;
function inside(u){return u.pathname==="/"||u.pathname==="/search"||(/^\\/category\\/[^/]+$/.test(u.pathname)&&u.pathname!=="/category/vehicles")}
function stop(e){e.preventDefault();e.stopImmediatePropagation()}
addEventListener("click",function(e){
var a=e.target.closest&&e.target.closest("a[href]");if(!a||e.button)return;
var u=new URL(a.href);if(u.origin!==location.origin)return;
if(inside(u)){stop(e);var to=base+(u.pathname==="/"?"":u.pathname)+u.search+u.hash;if(e.metaKey||e.ctrlKey||e.shiftKey)open(to,"_blank","noopener");else location.assign(to)}
else if(u.pathname.indexOf("/preview/")===0){if(e.metaKey||e.ctrlKey||e.shiftKey){e.stopImmediatePropagation();return}stop(e);location.assign(u.href)}
else{stop(e);open(u.href,"_blank","noopener,noreferrer")}
},true);
addEventListener("submit",function(e){
var f=e.target;if(f.matches(".save-form"))return stop(e);
if(f.getAttribute("action")==="/search"){stop(e);location.assign(base+"/search?"+new URLSearchParams(new FormData(f)))}
},true)})()`;

export const PreviewLinks = () => <script dangerouslySetInnerHTML={{ __html: SCRIPT }} />;
