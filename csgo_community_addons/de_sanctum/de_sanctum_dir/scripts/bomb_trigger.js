import { Instance } from "cs_script/point_script";

let plantedC4 = null;
let bombDefused = false;
let enabled = true;

let volcanoActive = false;
let volcanoStartTime = 0;
let volcanoHasTriggered = false;
let triggeredStages = {
    rumble: false,
    start: false,
    mid: false,
    end: false
};

function debug(message) {
    if (enabled == true) {
        Instance.Msg(message);
    }
}

function VolcanoExplosionThink() {
    if (!volcanoActive) return;

    let elapsed = Instance.GetGameTime() - volcanoStartTime;

    if (!triggeredStages.rumble && elapsed >= 4) {
        Instance.EntFireAtName({
            name: "volcano.eruption_low_frequency_rumble",
            input: "StartSound"
        });
        triggeredStages.rumble = true;
        debug("Triggered: volcano rumble sound");
    }

    if (!triggeredStages.start && elapsed >= 8) {
        Instance.EntFireAtName({
            name: "volcano_erruption_start",
            input: "Trigger"
        });
        triggeredStages.start = true;
        debug("Triggered: volcano eruption start");
    }

    if (!triggeredStages.mid && elapsed >= 12) {
        Instance.EntFireAtName({
            name: "volcano_erruption_mid",
            input: "Trigger"
        });
        triggeredStages.mid = true;
        debug("Triggered: volcano eruption mid");
    }

    if (!triggeredStages.end && elapsed >= 18) {
        Instance.EntFireAtName({
            name: "volcano_erruption_end",
            input: "Trigger"
        });
        triggeredStages.end = true;
        debug("Triggered: volcano eruption end");
        volcanoActive = false;
        return;
    }

    Instance.SetNextThink(Instance.GetGameTime() + 0.1);
}

Instance.SetThink(VolcanoExplosionThink);

function triggerVolcanoExplosion() {
    debug("Starting volcano explosion sequence");
    volcanoActive = true;
    volcanoStartTime = Instance.GetGameTime();
    triggeredStages = {
        rumble: false,
        start: false,
        mid: false,
        end: false
    };
    Instance.SetNextThink(Instance.GetGameTime() + 0.1);
}

Instance.OnBombPlant((event) => {
    debug("Bomb has been planted");
    plantedC4 = event.plantedC4;
    bombDefused = false;
});

Instance.OnBombDefuse((event) => {
    debug("Bomb has been defused");
    bombDefused = true;
    plantedC4 = null;
});

Instance.OnRoundEnd((event) => {
    if (!bombDefused && plantedC4 && event.reason === 3 && !volcanoHasTriggered) {
        debug("Bomb exploded - first time");
        debug("Triggering volcano");
        triggerVolcanoExplosion();
        volcanoHasTriggered = true;
    }
    plantedC4 = null;
    bombDefused = false;
});

Instance.OnScriptInput("VolcanoEruption", () => {
        Instance.Msg("Running VolcanoExplosion");
        triggerVolcanoExplosion();
        volcanoHasTriggered = true;
});
