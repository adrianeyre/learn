/**
 * The click-to-load YouTube player (ADR 0026). Until the Learner presses play, the page holds only this site's own
 * thumbnail and button: no iframe, no script and no preconnect to YouTube or Google.
 */

/**
 * Runs straight after each `<div data-video>`. Shows its play button (it does nothing without JavaScript) and, when
 * it's pressed, swaps it for YouTube's player on `youtube-nocookie.com`, moving focus there. YouTube refuses to play
 * without a referrer (error 153), so the player is sent this site's address, but not which page it's on. Captions
 * are on from the start.
 */
export const VIDEO_EMBED_SCRIPT = `(function(){var v=document.currentScript.previousElementSibling,b=v.querySelector('button');b.hidden=false;b.addEventListener('click',function(){var f=document.createElement('iframe');f.title=v.dataset.title;f.allow='autoplay; encrypted-media; fullscreen; picture-in-picture';f.allowFullscreen=true;f.referrerPolicy='strict-origin';f.src='https://www.youtube-nocookie.com/embed/'+encodeURIComponent(v.dataset.video)+'?autoplay=1&cc_load_policy=1&cc_lang_pref=en&rel=0';b.replaceWith(f);f.focus();},{once:true});})();`;
