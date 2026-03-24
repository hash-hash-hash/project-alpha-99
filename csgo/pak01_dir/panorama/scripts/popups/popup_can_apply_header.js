"use strict";
/// <reference path="../csgo.d.ts" />
/// <reference path="../common/iteminfo.ts" />
/// <reference path="popup_inspect_shared.ts" />
var CanApplyHeader;
(function (CanApplyHeader) {
    function Init(oTitleSettings) {
        oTitleSettings.headerPanel.RemoveClass('hidden');
        _SetTitle(oTitleSettings);
        _SetUpDesc(oTitleSettings);
        _SetUpWarning(oTitleSettings);
    }
    CanApplyHeader.Init = Init;
    function _SetTitle(oTitleSettings) {
        if (oTitleSettings.type === 'sticker' && !oTitleSettings.isRemove) {
            const listStickers = ItemInfo.GetitemStickerList(oTitleSettings.itemId);
            oTitleSettings.contextPanel.SetDialogVariableInt("sticker_count", listStickers.length + 1);
            oTitleSettings.contextPanel.SetDialogVariableInt("max_stickers", 5);
            oTitleSettings.contextPanel.SetDialogVariable("CanApplyTitle", $.Localize('#popup_can_sticker_button', oTitleSettings.contextPanel));
            return;
        }
        let title = oTitleSettings.isRemove ? '#SFUI_InvContextMenu_can_stick_Wear_full_' + oTitleSettings.type : '#SFUI_InvContextMenu_stick_use_' + oTitleSettings.type;
        if (InspectShared.GetPopupSetting('work_type') === 'can_wrap_sticker')
            title = oTitleSettings.toolId ? '#CSGO_Tool_WrapStickerInDisplayCase_Title' : '#CSGO_Tool_UnWrapStickerInDisplayCase_Title';
        oTitleSettings.contextPanel.SetDialogVariable("CanApplyTitle", $.Localize(title, oTitleSettings.contextPanel));
    }
    function _SetUpDesc(oTitleSettings) {
        const currentName = InventoryAPI.GetItemNameUncustomized(oTitleSettings.itemId);
        oTitleSettings.contextPanel.SetDialogVariable('tool_target_name', currentName);
        let desc = oTitleSettings.isRemove ? '#popup_can_stick_scrape_full_' + oTitleSettings.type : '#popup_can_stick_desc';
        if (InspectShared.GetPopupSetting('work_type') === 'can_wrap_sticker')
            desc = '';
        oTitleSettings.contextPanel.SetDialogVariable("CanApplyDesc", $.Localize(desc, oTitleSettings.contextPanel));
    }
    function _SetUpWarning(oTitleSettings) {
        const elLabel = oTitleSettings.headerPanel.FindChildTraverse('id-can-apply-warning');
        if (InspectShared.GetPopupSetting('work_type') === 'can_wrap_sticker') {
            elLabel.visible = true;
            elLabel.FindChildInLayoutFile('id-can-apply-warning-text').SetLocString(oTitleSettings.toolId ? '#CSGO_Tool_WrapStickerInDisplayCase_Desc' : '#CSGO_Tool_UnWrapStickerInDisplayCase_Desc');
            return;
        }
        if (oTitleSettings.isRemove && InspectShared.GetPopupSetting('work_type') == 'remove_keychain') {
            elLabel.visible = true;
            const numKeychainRemoveToolChargesRemaining = InventoryAPI.GetCacheTypeElementFieldByIndex('KeychainRemoveToolCharges', 0, 'charges');
            elLabel.SetDialogVariableInt('item_count', numKeychainRemoveToolChargesRemaining);
            elLabel.FindChildInLayoutFile('id-can-apply-warning-text').SetLocString('#Notify_KeychainRemoveTool_ChargesUseToRemove');
            return;
        }
        elLabel.visible = !oTitleSettings.isRemove;
        if (oTitleSettings.isRemove) {
            return;
        }
        let warningText = _GetWarningTradeRestricted(oTitleSettings);
        warningText = !warningText ? '#SFUI_InvUse_Warning_use_can_stick_' + oTitleSettings.type : warningText;
        if (ItemInfo.IsFauxOrRentalOrPreviewTool(oTitleSettings.toolId)) {
            warningText = '#SFUI_InvUse_Warning_use_can_stick_previewonly_' + oTitleSettings.type;
            let bPhantomDisplayItemCannotApply = true;
            oTitleSettings.contextPanel.SetHasClass('can_apply_previewonly_phantom_display', bPhantomDisplayItemCannotApply);
        }
        warningText = $.Localize(warningText, elLabel);
        oTitleSettings.contextPanel.SetDialogVariable("CanApplyWarning", warningText);
    }
    function _GetWarningTradeRestricted(oTitleSettings) {
        let strSpecialWarning = '';
        let strSpecialParam = null;
        const bIsPerfectWorld = MyPersonaAPI.GetLauncherType() === "perfectworld" ? true : false;
        if (!bIsPerfectWorld) {
            if (InventoryAPI.IsMarketable(oTitleSettings.itemId)) {
                if (!InventoryAPI.IsPotentiallyMarketable(oTitleSettings.toolId)) {
                    strSpecialParam = String(InventoryAPI.GetItemAttributeValue(oTitleSettings.toolId, "tradable after date"));
                    if (strSpecialParam !== undefined && strSpecialParam !== null) {
                        strSpecialWarning = _GetSpecialWarningString(oTitleSettings, strSpecialParam, "marketrestricted");
                    }
                }
                else {
                    strSpecialWarning = _GetStickerMarketDateGreater(oTitleSettings);
                }
            }
        }
        else {
            strSpecialWarning = _GetStickerMarketDateGreater(oTitleSettings);
        }
        return strSpecialWarning;
    }
    function _GetStickerMarketDateGreater(oTitleSettings) {
        const rtTradableAfterSticker = InventoryAPI.GetItemAttributeValue(oTitleSettings.toolId, "{uint32}tradable after date");
        const rtTradableAfterWeapon = InventoryAPI.GetItemAttributeValue(oTitleSettings.itemId, "{uint32}tradable after date");
        if (rtTradableAfterSticker != undefined && rtTradableAfterSticker != null &&
            (rtTradableAfterWeapon == undefined || rtTradableAfterWeapon == null || rtTradableAfterSticker > rtTradableAfterWeapon)) {
            let strSpecialParam = null;
            strSpecialParam = String(InventoryAPI.GetItemAttributeValue(oTitleSettings.toolId, "tradable after date"));
            if (strSpecialParam != undefined && strSpecialParam != null) {
                return _GetSpecialWarningString(oTitleSettings, strSpecialParam, "traderestricted");
            }
        }
        return '';
    }
    function _GetSpecialWarningString(oTitleSettings, strSpecialParam, warningText) {
        const elLabel = oTitleSettings.headerPanel.FindChildInLayoutFile('id-can-apply-warning');
        elLabel.SetDialogVariable('date', strSpecialParam);
        return "#popup_can_stick_warning_" + warningText + "_" + oTitleSettings.type;
    }
})(CanApplyHeader || (CanApplyHeader = {}));
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoicG9wdXBfY2FuX2FwcGx5X2hlYWRlci5qcyIsInNvdXJjZVJvb3QiOiIiLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uLy4uL2NvbnRlbnQvY3Nnby9wYW5vcmFtYS9zY3JpcHRzL3BvcHVwcy9wb3B1cF9jYW5fYXBwbHlfaGVhZGVyLnRzIl0sIm5hbWVzIjpbXSwibWFwcGluZ3MiOiI7QUFBQSxxQ0FBcUM7QUFDckMsOENBQThDO0FBQzlDLGdEQUFnRDtBQWtCaEQsSUFBVSxjQUFjLENBaUt2QjtBQWpLRCxXQUFVLGNBQWM7SUFFdkIsU0FBZ0IsSUFBSSxDQUFFLGNBQWtDO1FBRXZELGNBQWMsQ0FBQyxXQUFXLENBQUMsV0FBVyxDQUFFLFFBQVEsQ0FBRSxDQUFDO1FBRW5ELFNBQVMsQ0FBRSxjQUFjLENBQUUsQ0FBQztRQUM1QixVQUFVLENBQUUsY0FBYyxDQUFFLENBQUM7UUFDN0IsYUFBYSxDQUFFLGNBQWMsQ0FBRSxDQUFDO0lBQ2pDLENBQUM7SUFQZSxtQkFBSSxPQU9uQixDQUFBO0lBRUQsU0FBUyxTQUFTLENBQUUsY0FBa0M7UUFHckQsSUFBSSxjQUFjLENBQUMsSUFBSSxLQUFLLFNBQVMsSUFBSSxDQUFDLGNBQWMsQ0FBQyxRQUFRLEVBQ2pFO1lBQ0MsTUFBTSxZQUFZLEdBQUcsUUFBUSxDQUFDLGtCQUFrQixDQUFFLGNBQWMsQ0FBQyxNQUFNLENBQUUsQ0FBQztZQUUxRSxjQUFjLENBQUMsWUFBWSxDQUFDLG9CQUFvQixDQUFFLGVBQWUsRUFBRSxZQUFZLENBQUMsTUFBTSxHQUFHLENBQUMsQ0FBRSxDQUFDO1lBQzdGLGNBQWMsQ0FBQyxZQUFZLENBQUMsb0JBQW9CLENBQUUsY0FBYyxFQUFFLENBQUMsQ0FBRSxDQUFDO1lBQ3RFLGNBQWMsQ0FBQyxZQUFZLENBQUMsaUJBQWlCLENBQUUsZUFBZSxFQUFFLENBQUMsQ0FBQyxRQUFRLENBQUUsMkJBQTJCLEVBQUUsY0FBYyxDQUFDLFlBQVksQ0FBRSxDQUFDLENBQUM7WUFDeEksT0FBTztTQUNQO1FBRUQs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