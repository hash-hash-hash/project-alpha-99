import { Instance, BaseModelEntity } from "cs_script/point_script";

// mdl 1 - models/de_overpass/construction/ladder/ladder_stand_open_1.vmdl
// mdl 2 - models/de_overpass/overpass_bike/bike_01.vmdl
// mdl 3 - models/generic/terrace_set_01/terrace_chair_01.vmdl


function GetProp() {
    const ent = Instance.FindEntityByName("volcano_mesh");
    if (ent instanceof BaseModelEntity) return ent;
}

let startColor = { r: 255, g: 255, b: 255, a: 255 };
let endColor = { r: 160, g: 160, b: 160, a: 255 };
let duration = 7;

let fadeOutActive = false;
let fadeOutStartTime = 0;
let fadeOutProp = null;

function FadeOutThink() {
    
    if (!fadeOutActive || !fadeOutProp) return;

    let elapsed = Instance.GetGameTime() - fadeOutStartTime;
    let t = Math.min(elapsed / duration, 1); // clamp t between 0 and 1

    let lerpedColor = {
        r: Math.round(startColor.r + t * (endColor.r - startColor.r)),
        g: Math.round(startColor.g + t * (endColor.g - startColor.g)),
        b: Math.round(startColor.b + t * (endColor.b - startColor.b)),
        a: Math.round(startColor.a + t * (endColor.a - startColor.a)),
    };

    fadeOutProp.SetColor(lerpedColor);

    if (t < 1) {
        Instance.SetNextThink(Instance.GetGameTime() + 0.016); // ~60fps
    } else {
        fadeOutActive = false;
        fadeOutProp = null;
    }
}

Instance.SetThink(FadeOutThink);

Instance.OnScriptInput("FadeOutStart", () => {
    const prop = GetProp();
    if (prop) {
        Instance.Msg("Running FadeOutStart");
        fadeOutActive = true;
        fadeOutStartTime = Instance.GetGameTime();
        fadeOutProp = prop;
        Instance.SetNextThink(Instance.GetGameTime() + 0.016);
    }
});

