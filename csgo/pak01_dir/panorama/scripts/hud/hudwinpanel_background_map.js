"use strict";
/// <reference path="../csgo.d.ts" />
/// <reference path="../avatar.ts" />
/// <reference path="../digitpanel.ts" />
/// <reference path="../particle_controls.ts" />
/// <reference path="../common/iteminfo.ts" />
/// <reference path="../common/scheduler.ts" />
/// <reference path="../common/teamcolor.ts" />
var MvpBackgroundMap;
(function (MvpBackgroundMap) {
    function SetUpMapWinPanel(xuid, reason, team, elParent) {
        let strTeam = team === 3 ? 'ct' : 't';
        let mvpCharItemId = GameStateAPI.GetPlayerCharacterItemID(xuid);
        let oSettings;
        let isNonPremier;
        if (!mvpCharItemId)
            mvpCharItemId = LoadoutAPI.GetItemID(strTeam, 'customplayer');
        let teamOverride = $.GetContextPanel().Data().teamOverride;
        if (teamOverride) {
            $.GetContextPanel().SetHasClass('WinPanelRoot--Win--T', $.GetContextPanel().Data().teamOverride === 2);
            $.GetContextPanel().SetHasClass('WinPanelRoot--Win--CT', $.GetContextPanel().Data().teamOverride === 3);
        }
        let mode = $.GetContextPanel().Data().gameModeOverride;
        if (mode && !GameStateAPI.IsQueuedMatchmaking()) {
            mode = $.GetContextPanel().Data().gameModeOverride;
        }
        else {
            if (mode === 'competitive' && GameStateAPI.GetPlayerCompetitiveRankType(xuid) === 'Premier') {
                mode = 'premier';
            }
            else {
                mode = GameStateAPI.GetGameModeInternalName(false);
            }
        }
        isNonPremier = mode.toLowerCase() !== 'premier';
        $.GetContextPanel().SetHasClass('non-premier', isNonPremier);
        oSettings = {
            mapPanel: elParent.FindChild('id-match-mvp-map'),
            numTeam: team,
            mvpTeam: strTeam,
            mvpCharModel: ItemInfo.GetModelPlayer(mvpCharItemId),
            backgroundCharModel: strTeam === 't' ? "models/player/ctm_sas.vmdl" : "models/player/tm_phoenix.vmdl",
            backgroundEntities: ['background_particles_squares', 'background_particles_basic', 'background_particles_vertical']
        };
        SetFlairModel(oSettings, xuid);
        if (isNonPremier) {
            _MvpMapPanelLogicNonPremier(oSettings);
        }
        else {
            switch (reason) {
                case 1:
                    _MvpMapPanelLogicCelebrate(oSettings);
                    break;
                case 2:
                    _MvpMapPanelLogicCelebrate(oSettings);
                    break;
                case 3:
                    _MvpMapPanelLogicCelebrate(oSettings);
                    break;
                case 4:
                    _MvpMapPanelLogicCelebrate(oSettings);
                    break;
                case 5:
                    _MvpMapPanelLogicCelebrate(oSettings);
                    break;
                case 7:
                    _MvpMapPanelLogicCelebrate(oSettings);
                    break;
                case 9:
                    _MvpMapPanelLogicAceRound(oSettings);
                    break;
                case 10:
                    _MvpMapPanelLogicBurnDamage(oSettings);
                    break;
                case 11:
                    _MvpMapPanelLogicBlastDamage(oSettings);
                    break;
                case 12:
                    break;
                case 13:
                    _MvpMapPanelLogicBombPlant(oSettings);
                    break;
                case 14:
                    _MvpMapPanelLogicBombDefuse(oSettings);
                    break;
                case 15:
                    _MvpMapPanelLogicThreeKills(oSettings);
                    break;
                case 16:
                    _MvpMapPanelLogicFourKills(oSettings);
                    break;
            }
        }
    }
    MvpBackgroundMap.SetUpMapWinPanel = SetUpMapWinPanel;
    function MakeMvpMapPanel(elParent) {
        if (elParent.FindChildInLayoutFile('id-match-mvp-map')) {
            elParent.RemoveAndDeleteChildren();
        }
        return $.CreatePanel('MapPlayerPreviewPanel', elParent, 'id-match-mvp-map', {
            "require-composition-layer": "true",
            "pin-fov": "vertical",
            "transparent-background": "false",
            class: 'mvp_map',
            camera: 'camera',
            map: 'ui/match_mvp',
            mouse_rotate: false,
            playername: "mvp_char",
            animgraphcharactermode: "mvp-banner"
        });
    }
    function _MvpMapPanelLogicAceRound(oSettings) {
        let elMap = oSettings.mapPanel;
        let itemId = InventoryAPI.GetFauxItemIDFromDefAndPaintIndex(InventoryAPI.GetItemDefinitionIndexFromDefinitionName('weapon_awp'), 0);
        elMap.TransitionToCamera('camera_start', 0);
        HideCharacters(oSettings);
        elMap.SetActiveCharacter(0);
        elMap.SetPlayerModel(oSettings.mvpCharModel);
        elMap.EquipPlayerWithItem(itemId);
        elMap.PlaySequence('banner_awp_ace_gun');
        let model = oSettings.backgroundCharModel;
        elMap.SetActiveCharacter(1);
        elMap.SetPlayerModel(model);
        elMap.PlaySequence('banner_awp_ace_a');
        elMap.SetActiveCharacter(2);
        elMap.SetPlayerModel(model);
        elMap.PlaySequence('banner_awp_ace_b');
        elMap.SetActiveCharacter(3);
        elMap.SetPlayerModel(model);
        elMap.PlaySequence('banner_awp_ace_c');
        elMap.SetActiveCharacter(4);
        elMap.SetPlayerModel(model);
        elMap.PlaySequence('banner_awp_ace_d');
        elMap.SetActiveCharacter(5);
        elMap.SetPlayerModel(model);
        elMap.PlaySequence('banner_awp_ace_e');
        oSettings.playerIndexes = [0, 1, 2, 3, 4, 5];
        ShowCharacters(oSettings);
        oSettings.backgroundIndex = 2;
        SharedMapLogic(oSettings);
        elMap.FireEntityInput("env_effects_ace", "start");
        $.Schedule(1.1, () => {
            elMap.TransitionToCamera('camera', 1.2);
        });
        $.Schedule(1.8, () => {
            elMap.FireEntityInput("card", "Enable");
            elMap.FireEntityInput("card", "SetAnimationNotLooping", "ace_card_anim");
        });
        $.Schedule(2.8, () => {
            elMap.FireEntityInput('mvp_awp_blast', 'Stop');
            elMap.FireEntityInput('mvp_awp_blast', 'Start');
        });
        $.Schedule(2.8, () => {
            elMap.TransitionToCamera('camera_card', .1);
        });
        $.Schedule(10.0, () => {
            elMap.FireEntityInput("card", "Disable");
            elMap.FireEntityInput("card", "SetAnimationNotLooping", "idle_offscreen");
        });
    }
    function _MvpMapPanelLogicThreeKills(oSettings) {
        let elMap = oSettings.mapPanel;
        let itemId = InventoryAPI.GetFauxItemIDFromDefAndPaintIndex(InventoryAPI.GetItemDefinitionIndexFromDefinitionName('weapon_p250'), 0);
        elMap.TransitionToCamera('camera_start', 0);
        HideCharacters(oSettings);
        elMap.SetActiveCharacter(0);
        elMap.SetPlayerModel(oSettings.mvpCharModel);
        elMap.EquipPlayerWithItem(itemId);
        elMap.PlaySequence('banner_pistol3shot');
        let model = oSettings.backgroundCharModel;
        elMap.SetActiveCharacter(1);
        elMap.SetPlayerModel(model);
        elMap.PlaySequence('banner_3shot_a');
        elMap.SetActiveCharacter(2);
        elMap.SetPlayerModel(model);
        elMap.PlaySequence('banner_3shot_b');
        elMap.SetActiveCharacter(3);
        elMap.SetPlayerModel(model);
        elMap.PlaySequence('banner_3shot_c');
        oSettings.playerIndexes = [0, 1, 2, 3];
        ShowCharacters(oSettings);
        oSettings.backgroundIndex = 2;
        SharedMapLogic(oSettings);
        elMap.FireEntityInput("env_effects_multikill", "Start");
        $.Schedule(1.2, () => {
            elMap.TransitionToCamera('camera', 1);
        });
    }
    function _MvpMapPanelLogicFourKills(oSettings) {
        let elMap = oSettings.mapPanel;
        let itemId = InventoryAPI.GetFauxItemIDFromDefAndPaintIndex(InventoryAPI.GetItemDefinitionIndexFromDefinitionName('weapon_p250'), 0);
        elMap.TransitionToCamera('camera_start', 0);
        HideCharacters(oSettings);
        elMap.SetActiveCharacter(0);
        elMap.SetPlayerModel(oSettings.mvpCharModel);
        elMap.EquipPlayerWithItem(itemId);
        elMap.PlaySequence('banner_pistol4shot');
        let model = oSettings.backgroundCharModel;
        elMap.SetActiveCharacter(1);
        elMap.SetPlayerModel(model);
        elMap.PlaySequence('banner_4shot_a');
        elMap.SetActiveCharacter(2);
        elMap.SetPlayerModel(model);
        elMap.PlaySequence('banner_4shot_b');
        elMap.SetActiveCharacter(3);
        elMap.SetPlayerModel(model);
        elMap.PlaySequence('banner_4shot_c');
        elMap.SetActiveCharacter(4);
        elMap.SetPlayerModel(model);
        elMap.PlaySequence('banner_4shot_d');
        oSettings.playerIndexes = [0, 1, 2, 3, 4];
        ShowCharacters(oSettings);
        oSettings.backgroundIndex = 2;
        SharedMapLogic(oSettings);
        elMap.FireEntityInput("env_effects_multikill", "Start");
        $.Schedule(1.2, () => {
            elMap.TransitionToCamera('camera_4_kill', 1);
        });
    }
    function _MvpMapPanelLogicCelebrate(oSettings) {
        let elMap = oSettings.mapPanel;
        elMap.TransitionToCamera('camera_celebrate', 0);
        HideCharacters(oSettings);
        $.Schedule(.1, () => {
            elMap.TransitionToCamera('camera_start', 3);
        });
        elMap.SetActiveCharacter(6);
        elMap.SetPlayerModel(oSettings.mvpCharModel);
        elMap.PlaySequence('celebrate_stretch_noweap_idle0' + (Math.round(Math.random() * 3) + 1));
        oSettings.playerIndexes = [6];
        ShowCharacters(oSettings);
        oSettings.backgroundIndex = 1;
        SharedMapLogic(oSettings);
    }
    function _MvpMapPanelLogicBombPlant(oSettings) {
        let elMap = oSettings.mapPanel;
        let itemId = InventoryAPI.GetFauxItemIDFromDefAndPaintIndex(InventoryAPI.GetItemDefinitionIndexFromDefinitionName('weapon_c4'), 0);
        elMap.TransitionToCamera('camera_plant', 0);
        HideCharacters(oSettings);
        elMap.SetActiveCharacter(12);
        elMap.SetPlayerModel(oSettings.mvpCharModel);
        elMap.EquipPlayerWithItem(itemId);
        elMap.PlaySequence('banner_bomb_plant');
        elMap.FireEntityInput('mvp_char12', 'Alpha');
        elMap.SetActiveCharacter(13);
        elMap.SetPlayerModel(oSettings.mvpCharModel);
        elMap.EquipPlayerWithItem(itemId);
        elMap.PlaySequence('banner_bomb_plant');
        elMap.FireEntityInput('mvp_background_particles', 'SetControlPoint', '20: 0 0 ' + oSettings.numTeam);
        oSettings.playerIndexes = [13];
        ShowCharacters(oSettings);
        oSettings.backgroundIndex = 2;
        SharedMapLogic(oSettings);
        elMap.FireEntityInput('mvp_chicken', 'Start');
        $.Schedule(3.8, () => {
            elMap.FireEntityInput('mvp_char12', 'Alpha', '255');
        });
        $.Schedule(4.0, () => {
            elMap.FireEntityInput('mvp_bomb_light', 'start');
        });
    }
    function _MvpMapPanelLogicBombDefuse(oSettings) {
        let elMap = oSettings.mapPanel;
        let itemId = InventoryAPI.GetFauxItemIDFromDefAndPaintIndex(InventoryAPI.GetItemDefinitionIndexFromDefinitionName('weapon_c4'), 0);
        elMap.TransitionToCamera('camera_defuse', 0);
        HideCharacters(oSettings);
        elMap.SetActiveCharacter(1);
        elMap.SetPlayerModel(oSettings.mvpCharModel);
        elMap.EquipPlayerWithItem(itemId);
        elMap.PlaySequence('banner_bomb_defusal_ver' + (Math.round(Math.random()) + 1));
        elMap.FireEntityInput('mvp_background_particles', 'SetControlPoint', '20: 0 0 ' + oSettings.numTeam);
        oSettings.playerIndexes = [1];
        ShowCharacters(oSettings);
        oSettings.backgroundIndex = 2;
        SharedMapLogic(oSettings);
    }
    function _MvpMapPanelLogicBurnDamage(oSettings) {
        let elMap = oSettings.mapPanel;
        let model = oSettings.backgroundCharModel;
        elMap.TransitionToCamera('camera_start', 0);
        HideCharacters(oSettings);
        elMap.SetActiveCharacter(7);
        elMap.SetPlayerModel(model);
        elMap.PlaySequence('banner_fire');
        elMap.SetActiveCharacter(6);
        elMap.SetPlayerModel(oSettings.mvpCharModel);
        elMap.PlaySequence('celebrate_stretch_noweap_idle0' + (Math.round(Math.random() * 3) + 1));
        oSettings.playerIndexes = [6, 7];
        ShowCharacters(oSettings);
        oSettings.backgroundIndex = 2;
        SharedMapLogic(oSettings);
        elMap.FireEntityInput('mvp_burndamage_effects', 'start');
    }
    function _MvpMapPanelLogicBlastDamage(oSettings) {
        let elMap = oSettings.mapPanel;
        elMap.TransitionToCamera('camera_grenade_start', 0);
        HideCharacters(oSettings);
        elMap.SetActiveCharacter(11);
        elMap.SetPlayerModel(oSettings.mvpCharModel);
        elMap.PlaySequence('banner_bomb_blast_toss');
        elMap.SetActiveCharacter(8);
        elMap.SetPlayerModel(oSettings.backgroundCharModel);
        elMap.PlaySequence('banner_bomb_blast01');
        elMap.SetActiveCharacter(9);
        elMap.SetPlayerModel(oSettings.backgroundCharModel);
        elMap.PlaySequence('banner_bomb_blast02');
        elMap.SetActiveCharacter(10);
        elMap.SetPlayerModel(oSettings.backgroundCharModel);
        elMap.PlaySequence('banner_bomb_blast03');
        oSettings.playerIndexes = [8, 9, 10];
        ShowCharacters(oSettings);
        oSettings.backgroundIndex = 2;
        SharedMapLogic(oSettings);
        $.Schedule(2, () => {
            elMap.TransitionToCamera('camera_grenade', 1);
            elMap.FireEntityInput('mvp_char11', 'Alpha', '255');
        });
        $.Schedule(5, () => {
            elMap.FireEntityInput('mvp_char10', 'Alpha', '0');
        });
    }
    function _MvpMapPanelLogicNonPremier(oSettings) {
        let elMap = oSettings.mapPanel;
        elMap.TransitionToCamera('camera_start', 0);
        $.Schedule(.1, () => {
            elMap.TransitionToCamera('camera_non_premier', 3);
        });
        oSettings.playerIndexes = [];
        HideCharacters(oSettings);
        oSettings.backgroundIndex = 0;
        SharedMapLogic(oSettings);
    }
    function SharedMapLogic(oSettings) {
        let ctLightColor = '67 162 230';
        let tLightColor = '129 107 28';
        oSettings.mapPanel.FireEntityInput('mvp_burndamage_effects', 'Stop');
        oSettings.mapPanel.FireEntityInput("env_effects_multikill", "Stop");
        oSettings.mapPanel.FireEntityInput("env_effects_ace", "Stop");
        oSettings.mapPanel.FireEntityInput('mvp_bomb_light', 'Stop');
        oSettings.mapPanel.FireEntityInput('mvp_chicken', 'Stop');
        oSettings.mapPanel.FireEntityInput('env_effects_basic', 'Stop');
        oSettings.mapPanel.FireEntityInput('mvp_light_spot', 'SetColor', oSettings.mvpTeam === 'ct' ? ctLightColor : tLightColor);
        oSettings.mapPanel.FireEntityInput('mvp_light_spot2', 'SetColor', oSettings.mvpTeam === 'ct' ? ctLightColor : tLightColor);
        SetBackgroundParticles(oSettings);
    }
    function SetBackgroundParticles(oSettings) {
        oSettings.backgroundEntities.forEach(entry => { oSettings.mapPanel.FireEntityInput(entry, 'Stop'); });
        oSettings.mapPanel.FireEntityInput(oSettings.backgroundEntities[oSettings.backgroundIndex], 'Start');
        oSettings.mapPanel.FireEntityInput(oSettings.backgroundEntities[oSettings.backgroundIndex], 'SetControlPoint', '20: 0 0 ' + oSettings.numTeam);
    }
    function HideCharacters(oSettings) {
        let numChars = 13;
        for (let i = 0; i <= numChars; i++) {
            oSettings.mapPanel.FireEntityInput('mvp_char' + i, 'Alpha', '0');
            oSettings.mapPanel.SetActiveCharacter(i);
            oSettings.mapPanel.PlaySequence('idle_offscreen');
        }
    }
    function ShowCharacters(oSettings) {
        for (let i = 0; i < oSettings.playerIndexes.length; i++) {
            oSettings.mapPanel.FireEntityInput('mvp_char' + oSettings.playerIndexes[i], 'Alpha', '255');
        }
    }
    function SetFlairModel(oSettings, xuid) {
        let flairItemId = InventoryAPI.GetFlairItemId(xuid);
        oSettings.mapPanel.FireEntityInput("item", "SetItem", flairItemId);
    }
})(MvpBackgroundMap || (MvpBackgroundMap = {}));
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiaHVkd2lucGFuZWxfYmFja2dyb3VuZF9tYXAuanMiLCJzb3VyY2VSb290IjoiIiwic291cmNlcyI6WyIuLi8uLi8uLi8uLi8uLi9jb250ZW50L2NzZ28vcGFub3JhbWEvc2NyaXB0cy9odWQvaHVkd2lucGFuZWxfYmFja2dyb3VuZF9tYXAudHMiXSwibmFtZXMiOltdLCJtYXBwaW5ncyI6IjtBQUFBLHFDQUFxQztBQUNyQyxxQ0FBcUM7QUFDckMseUNBQXlDO0FBQ3pDLGdEQUFnRDtBQUNoRCw4Q0FBOEM7QUFDOUMsK0NBQStDO0FBQy9DLCtDQUErQztBQWEvQyxJQUFVLGdCQUFnQixDQTBmekI7QUExZkQsV0FBVSxnQkFBZ0I7SUFFdEIsU0FBZ0IsZ0JBQWdCLENBQUUsSUFBWSxFQUFFLE1BQWMsRUFBRSxJQUFZLEVBQUUsUUFBZ0I7UUFHMUYsSUFBSSxPQUFPLEdBQUcsSUFBSSxLQUFLLENBQUMsQ0FBQyxDQUFDLENBQUMsSUFBSSxDQUFBLENBQUMsQ0FBQyxHQUFpQixDQUFDO1FBQ25ELElBQUksYUFBYSxHQUFHLFlBQVksQ0FBQyx3QkFBd0IsQ0FBRSxJQUFJLENBQUUsQ0FBQztRQUNsRSxJQUFJLFNBQTZCLENBQUM7UUFDbEMsSUFBSSxZQUFzQixDQUFDO1FBRTNCLElBQUssQ0FBQyxhQUFhO1lBQ2YsYUFBYSxHQUFHLFVBQVUsQ0FBQyxTQUFTLENBQUUsT0FBTyxFQUFFLGNBQWMsQ0FBRSxDQUFDO1FBRzFFLElBQUksWUFBWSxHQUFHLENBQUMsQ0FBQyxlQUFlLEVBQUUsQ0FBQyxJQUFJLEVBQUUsQ0FBQyxZQUFZLENBQUM7UUFDM0QsSUFBSSxZQUFZLEVBQ2hCO1lBQ1UsQ0FBQyxDQUFDLGVBQWUsRUFBRSxDQUFDLFdBQVcsQ0FBRSxzQkFBc0IsRUFBRSxDQUFDLENBQUMsZUFBZSxFQUFFLENBQUMsSUFBSSxFQUFFLENBQUMsWUFBWSxLQUFLLENBQUMsQ0FBRSxDQUFDO1lBQ3pHLENBQUMsQ0FBQyxlQUFlLEVBQUUsQ0FBQyxXQUFXLENBQUUsdUJBQXVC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