export default `
*{box-sizing:border-box;margin:0}html,body{height:100%;overflow:hidden;background:#10160f;font-family:Vazirmatn,Tahoma,sans-serif;color:#efe6cf;-webkit-user-select:none;user-select:none}
#view{position:fixed;inset:0;width:100%;height:100%;display:block;touch-action:none;outline:none}
#ui{position:fixed;inset:0;pointer-events:none}
#ui [hidden]{display:none!important}#ui button{font:inherit;color:inherit;background:none;border:0;cursor:pointer;pointer-events:auto;-webkit-tap-highlight-color:transparent}
#ui button:focus-visible{outline:2px solid #e2b95a;outline-offset:3px}
.menu{z-index:5;position:absolute;inset:0;display:flex;align-items:flex-end;pointer-events:auto;background:linear-gradient(270deg,rgba(11,17,11,.9) 0,rgba(11,17,11,.72) 30%,rgba(11,17,11,0) 62%);transition:opacity .5s}
.menu.off{opacity:0;pointer-events:none;visibility:hidden;transition:opacity .5s,visibility 0s .5s}
.panel{width:min(430px,100%);max-height:100%;overflow:auto;padding:28px clamp(22px,4vw,56px) clamp(24px,6vh,60px)}
.panel h1{font:700 clamp(56px,6.4vw,96px)/1 "Markazi Text",serif;color:#f4ead0;margin-bottom:10px;white-space:nowrap}
.panel p{font-size:15px;line-height:1.9;color:#d5ccb1;max-width:34ch}
.go{display:block;width:100%;margin:24px 0 22px;padding:14px 20px!important;background:#c79a41!important;color:#17200f!important;font-weight:700!important;font-size:17px!important;border-radius:3px;text-align:center;transition:background .15s}
.tr{display:block;width:100%;margin:-10px 0 20px;padding:10px!important;border:1px solid rgba(226,185,90,.5)!important;border-radius:3px;font-size:15px!important;color:#f0cf86!important}.tr:hover{background:rgba(226,185,90,.12)!important}.panel p b{color:#f0cf86}
.go:hover{background:#ddb35a!important}.go:disabled{background:#2b3a28!important;color:#b9b498!important;cursor:default;position:relative}
.bar{height:3px;background:#2b3a28;margin:-20px 0 22px;border-radius:2px;overflow:hidden}.bar i{display:block;height:100%;width:0;background:#c79a41;transition:width .2s}
.keys{display:grid;grid-template-columns:auto 1fr;gap:7px 14px;font-size:13.5px;color:#d5ccb1;align-items:center}
kbd{font:600 12px/1 Vazirmatn,Tahoma,sans-serif;direction:ltr;display:inline-block;min-width:26px;text-align:center;padding:5px 7px;border-radius:3px;background:rgba(239,230,207,.13);color:#f4ead0}
.keys div:nth-child(odd){direction:ltr;text-align:right;white-space:nowrap}
.opts{display:flex;flex-wrap:wrap;gap:8px 20px;margin-top:20px;font-size:13.5px;color:#a9a48a;align-items:center}.opts span{display:inline-flex;gap:3px;align-items:center}.opts label{display:inline-flex;gap:8px;align-items:center}.opts input[type=range]{-webkit-appearance:none;appearance:none;width:92px;height:18px;background:none;pointer-events:auto;cursor:pointer;direction:ltr}.opts input[type=range]::-webkit-slider-runnable-track{height:3px;border-radius:2px;background:linear-gradient(90deg,#dfb465 var(--p,50%),rgba(239,230,207,.22) 0)}.opts input[type=range]::-webkit-slider-thumb{-webkit-appearance:none;width:13px;height:13px;margin-top:-5px;border-radius:50%;background:#e8c887}.opts input[type=range]::-moz-range-track{height:3px;border-radius:2px;background:rgba(239,230,207,.22)}.opts input[type=range]::-moz-range-progress{height:3px;background:#dfb465}.opts input[type=range]::-moz-range-thumb{width:13px;height:13px;border:0;border-radius:50%;background:#e8c887}
#ui .opts button{padding:7px 9px;border-radius:3px;color:#d5ccb1}#ui .opts button:hover{background:rgba(239,230,207,.1)}#ui .opts button.on{background:rgba(199,154,65,.26);color:#f3d38a}
.compass{position:absolute;top:14px;left:50%;width:min(340px,60vw);height:44px;transform:translateX(-50%);overflow:hidden;direction:ltr;-webkit-mask:linear-gradient(90deg,transparent,#000 22%,#000 78%,transparent);mask:linear-gradient(90deg,transparent,#000 22%,#000 78%,transparent)}
.compass b{position:absolute;top:2px;transform:translateX(-50%);font-size:13px;font-weight:700;text-shadow:0 1px 4px #000;white-space:nowrap}.compass b.t{font-weight:400;font-size:11.5px;color:#f0cf86}
.compass:after{content:"";position:absolute;left:50%;top:19px;margin-left:-4px;border:4px solid transparent;border-top-color:#e2b95a}
.place{position:absolute;top:19%;width:100%;text-align:center;font:700 clamp(38px,5vw,60px)/1 "Markazi Text",serif;text-shadow:0 2px 18px rgba(0,0,0,.65);opacity:0;transition:opacity .9s}.place.on{opacity:1}
.prompt{position:absolute;bottom:24%;left:50%;transform:translateX(-50%);padding:9px 16px;background:rgba(14,21,13,.82);border-radius:4px;font-size:15px;opacity:0;transition:opacity .2s;white-space:nowrap}.prompt.on{opacity:1}
.toast{z-index:6;position:absolute;bottom:26px;right:26px;padding:9px 14px;background:rgba(14,21,13,.82);border-radius:4px;font-size:14px;opacity:0;transition:opacity .3s}.toast.on{opacity:1}
.dot{position:absolute;left:50%;top:50%;width:4px;height:4px;margin:-2px;border-radius:50%;background:rgba(255,250,235,.75);box-shadow:0 0 3px #000}
.map{z-index:4;position:absolute;inset:0;display:none;align-items:center;justify-content:center;background:rgba(9,13,8,.72);pointer-events:auto}.map.on{display:flex}.map canvas{width:min(92vw,86vh);height:min(92vw,86vh);border-radius:3px;box-shadow:0 12px 60px #000}
.touch{display:none}.is-touch .touch{display:block}.is-touch .keys{display:none}.stick{position:absolute;left:26px;bottom:26px;width:124px;height:124px;border-radius:50%;background:rgba(14,21,13,.36);pointer-events:auto;touch-action:none}.stick i{position:absolute;left:50%;top:50%;width:52px;height:52px;margin:-26px;border-radius:50%;background:rgba(239,230,207,.55)}
.tb{position:absolute;right:14px;bottom:30px;display:grid;grid-template-columns:repeat(5,50px);gap:7px}.tb button{height:50px;padding:0!important;border-radius:50%;background:rgba(14,21,13,.5)!important;font-size:13px!important;touch-action:none}
.hide-play{transition:opacity .3s}.paused .hide-play{opacity:0;pointer-events:none}.paused .touch{display:none}
@media(max-width:700px){.menu{background:linear-gradient(0deg,rgba(11,17,11,.95) 30%,rgba(11,17,11,.2))}.panel{width:100%}}
@media(prefers-reduced-motion:reduce){*{transition:none!important}}`;
