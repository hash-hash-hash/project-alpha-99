"use strict";
/// <reference path="../csgo.d.ts" />
/// <reference path="../inspect.ts" />
/// <reference path="../common/iteminfo.ts" />
/// <reference path="popup_can_apply_pick_slot.ts" />
/// <reference path="popup_inspect_async-bar.ts" />
var CapabilityCanPatch;
(function (CapabilityCanPatch) {
    function ResetPos() {
        $.GetContextPanel().Data().patchCharPos = 0;
        $.GetContextPanel().Data().bFirstCameraAnim = false;
        $.GetContextPanel().Data().prevCameraSlot = 0;
    }
    CapabilityCanPatch.ResetPos = ResetPos;
    function PreviewPatchOnChar(toolId, activeIndex, contextPanel) {
        $.DispatchEvent('CSGOPlaySoundEffect', 'sticker_nextPosition', 'MOUSE');
        let elPreviewPanel = contextPanel.FindChildInLayoutFile('CanApplyItemModel');
        let elCharPanel = elPreviewPanel.FindChildInLayoutFile("CharPreviewPanel");
        if (!elCharPanel || !elCharPanel.IsValid()) {
            return;
        }
        InventoryAPI.PreviewStickerInModelPanel(toolId, activeIndex, elCharPanel);
        CameraAnim(activeIndex, contextPanel);
    }
    CapabilityCanPatch.PreviewPatchOnChar = PreviewPatchOnChar;
    ;
    function CameraAnim(activeIndex, contextPanel) {
        let prevCameraSlot = contextPanel.Data().prevCameraSlot;
        if ((prevCameraSlot === activeIndex || activeIndex == -1) && prevCameraSlot)
            return;
        let elPreviewPanel = contextPanel.FindChildInLayoutFile('CanApplyItemModel');
        if (!InventoryAPI.IsItemInfoValid(elPreviewPanel.Data().id))
            return;
        contextPanel.Data().bFirstCameraAnim = true;
        InventoryAPI.HighlightPatchBySlot(activeIndex);
        _UpdatePreviewPanelSettingsForPatchPosition(elPreviewPanel.Data().id, activeIndex, contextPanel);
        prevCameraSlot = activeIndex;
    }
    CapabilityCanPatch.CameraAnim = CameraAnim;
    ;
    let m_positionData = [
        { type: 'chest', loadoutSlot: 'melee', pos: 0 },
        { type: 'rightarm', loadoutSlot: 'rifle1', pos: 1 },
        { type: 'rightleg', loadoutSlot: 'rifle1', pos: 1 },
        { type: 'rightside', loadoutSlot: 'rifle1', pos: 1 },
        { type: 'back', loadoutSlot: 'rifle1', pos: 2 },
        { type: 'leftarm', loadoutSlot: 'rifle1', pos: -1 },
        { type: 'leftside', loadoutSlot: 'rifle1', pos: -1 },
        { type: 'leftleg', loadoutSlot: 'rifle1', pos: -1 },
    ];
    function _UpdatePreviewPanelSettingsForPatchPosition(charItemId, activeIndex = 0, contextPanel) {
        let elPreviewPanel = contextPanel.FindChildInLayoutFile('CanApplyItemModel');
        const charTeam = InventoryAPI.GetItemTeam(elPreviewPanel.Data().id);
        let setting_team = charTeam.search('Team_CT') !== -1 ? 'ct' : 't';
        let patchPosition = InventoryAPI.GetCharacterPatchPosition(charItemId, activeIndex.toString());
        let oPositionData = m_positionData.filter(entry => entry.type === patchPosition)[0];
        if (!oPositionData) {
            contextPanel.Data().bFirstCameraAnim = false;
            return;
        }
        InspectModelImage.SetCharScene(elPreviewPanel.Data().id, LoadoutAPI.GetItemID(setting_team, oPositionData.loadoutSlot));
        let numTurns = 0;
        let CharPos = contextPanel.Data().patchCharPos;
        if (CharPos !== oPositionData.pos) {
            if (CharPos === 0 && oPositionData.pos === 1 ||
                CharPos === 1 && oPositionData.pos === 2 ||
                CharPos === 2 && oPositionData.pos === -1 ||
                CharPos === -1 && oPositionData.pos === 0) {
                numTurns = 1;
            }
            else if (CharPos === 2 && oPositionData.pos === 1 ||
                CharPos === 1 && oPositionData.pos === 0 ||
                CharPos === 0 && oPositionData.pos === -1 ||
                CharPos === -1 && oPositionData.pos === 2) {
                numTurns = -1;
            }
            else if (CharPos === 2 && oPositionData.pos === 0 ||
                CharPos === 1 && oPositionData.pos === -1 ||
                CharPos === -1 && oPositionData.pos === 1 ||
                CharPos === 0 && oPositionData.pos === 2) {
                numTurns = 2;
            }
        }
        contextPanel.Data().patchCharPos = oPositionData.pos;
        let elModelPanel = elPreviewPanel.FindChildInLayoutFile("CharPreviewPanel");
        if (numTurns < 0) {
            elModelPanel.TurnLeftCount(numTurns * -1);
        }
        else {
            elModelPanel.TurnRightCount(numTurns);
        }
        patchPosition = !patchPosition ? 'wide_intro' : patchPosition + _CameraForModel(charItemId, activeIndex);
        elModelPanel.Data().camera = 'char_inspect_' + patchPosition;
        elModelPanel.TransitionToCamera('cam_char_inspect_' + patchPosition, 1.25);
    }
    function _CameraForModel(charItemId, activeIndex) {
        const modelplayer = ItemInfo.GetModelPlayer(charItemId);
        if (modelplayer.indexOf('tm_jungle_raider_variantb2') !== -1 && activeIndex === 2) {
            return '_low';
        }
        if (modelplayer.indexOf('tm_professional_letg') !== -1 && activeIndex === 0) {
            return '_shoulder';
        }
        if (modelplayer.indexOf('tm_professional_letg') !== -1 && activeIndex === 2) {
            return '_offset';
        }
        if (modelplayer.indexOf('tm_professional_leth') !== -1 && activeIndex === 2) {
            return '_shoulder_top_left';
        }
        return '';
    }
})(CapabilityCanPatch || (CapabilityCanPatch = {}));
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoicG9wdXBfY2FwYWJpbGl0eV9jYW5fcGF0Y2guanMiLCJzb3VyY2VSb290IjoiIiwic291cmNlcyI6WyIuLi8uLi8uLi8uLi8uLi9jb250ZW50L2NzZ28vcGFub3JhbWEvc2NyaXB0cy9wb3B1cHMvcG9wdXBfY2FwYWJpbGl0eV9jYW5fcGF0Y2gudHMiXSwibmFtZXMiOltdLCJtYXBwaW5ncyI6IjtBQUFBLHFDQUFxQztBQUNyQyxzQ0FBc0M7QUFDdEMsOENBQThDO0FBQzlDLHFEQUFxRDtBQUNyRCxtREFBbUQ7QUFFbkQsSUFBVSxrQkFBa0IsQ0EySjNCO0FBM0pELFdBQVUsa0JBQWtCO0lBTzNCLFNBQWdCLFFBQVE7UUFFdkIsQ0FBQyxDQUFDLGVBQWUsRUFBRSxDQUFDLElBQUksRUFBRSxDQUFDLFlBQVksR0FBRyxDQUFDLENBQUM7UUFDNUMsQ0FBQyxDQUFDLGVBQWUsRUFBRSxDQUFDLElBQUksRUFBRSxDQUFDLGdCQUFnQixHQUFHLEtBQUssQ0FBQztRQUNwRCxDQUFDLENBQUMsZUFBZSxFQUFFLENBQUMsSUFBSSxFQUFFLENBQUMsY0FBYyxHQUFHLENBQUMsQ0FBQztJQUMvQyxDQUFDO0lBTGUsMkJBQVEsV0FLdkIsQ0FBQTtJQUVELFNBQWdCLGtCQUFrQixDQUFFLE1BQWMsRUFBRSxXQUFtQixFQUFFLFlBQXFCO1FBRTdGLENBQUMsQ0FBQyxhQUFhLENBQUUscUJBQXFCLEVBQUUsc0JBQXNCLEVBQUUsT0FBTyxDQUFFLENBQUM7UUFDMUUsSUFBSSxjQUFjLEdBQUcsWUFBWSxDQUFDLHFCQUFxQixDQUFFLG1CQUFtQixDQUFFLENBQUM7UUFDL0UsSUFBSSxXQUFXLEdBQUcsY0FBYyxDQUFDLHFCQUFxQixDQUFFLGtCQUFrQixDQUFFLENBQUM7UUFFN0UsSUFBSSxDQUFDLFdBQVcsSUFBSSxDQUFDLFdBQVcsQ0FBQyxPQUFPLEVBQUUsRUFDMUM7WUFDQyxPQUFPO1NBQ1A7UUFFRCxZQUFZLENBQUMsMEJBQTBCLENBQUUsTUFBTSxFQUFFLFdBQVcsRUFBRSxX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