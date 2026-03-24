"use strict";
/// <reference path="csgo.d.ts" />
/// <reference path="common/licenseutil.ts" />
/// <reference path="generated/items_event_current_generated_store.d.ts" />
/// <reference path="generated/items_event_current_generated_store.ts" />
var MainMenuMajorTile;
(function (MainMenuMajorTile) {
    const _m_cp = $.GetContextPanel();
    function _Init() {
        let bVisible = true;
        if (!MyPersonaAPI.IsConnectedToGC())
            bVisible = false;
        else if (LicenseUtil.GetCurrentLicenseRestrictions())
            bVisible = false;
        else if (!StoreAPI.GetStoreItemSalePrice(InventoryAPI.GetFauxItemIDFromDefAndPaintIndex(g_ActiveTournamentStoreLayout[1][0], 0), 1, ''))
            bVisible = false;
        _m_cp.SetHasClass('hidden', !bVisible);
        if (!bVisible)
            return;
        _m_cp.FindChildInLayoutFile('id-btn-open-major-hub').SetPanelEvent('onactivate', OpenMajorHub);
        _m_cp.SetHasClass('major-' + g_ActiveTournamentInfo.eventid.toString(), true);
        _m_cp.FindChildInLayoutFile('id-img-open-major-hub').SetImage('file://{images}/tournaments/backgrounds/pickem_mainmenu_promo_' + g_ActiveTournamentInfo.eventid + '.psd');
        let sRestriction = InventoryAPI.GetDecodeableRestriction("capsule");
        let bCanSellCapsules = (sRestriction !== "restricted" && sRestriction !== "xray");
        let bHasActualCapsulesForPurchase = false;
        _m_cp.SetHasClass('has-reduction', false);
        let tournamentEventId = NewsAPI.GetActiveTournamentEventID();
        let itemIdForStickerCapsule = InventoryAPI.GetFauxItemIDFromDefAndPaintIndex(g_ActiveTournamentStoreLayout[1][0], 0);
        if (bCanSellCapsules && (tournamentEventId !== 0) && ('' !== StoreAPI.GetStoreItemSalePrice(itemIdForStickerCapsule, 1, ''))) {
            _m_cp.FindChildInLayoutFile('id-open-major-item-image').itemid = itemIdForStickerCapsule;
            bHasActualCapsulesForPurchase = true;
            let reduction = StoreAPI.GetStoreItemPercentReduction(itemIdForStickerCapsule);
            _m_cp.SetHasClass('has-reduction', reduction !== '' && reduction !== undefined);
            _m_cp.FindChildInLayoutFile('id-items-banner').SetDialogVariable('items-text', reduction ? $.Localize('#store_sale') : $.Localize('#mainmenu_major_hub_items'));
        }
        let itemIdForChampions = InventoryAPI.GetFauxItemIDFromDefAndPaintIndex(g_ActiveTournamentStoreLayout[4][0], 0);
        if (bCanSellCapsules && (tournamentEventId !== 0) && ('' !== StoreAPI.GetStoreItemSalePrice(itemIdForChampions, 1, ''))) {
            _m_cp.FindChildInLayoutFile('id-open-major-item-image').itemid = itemIdForChampions;
        }
        _m_cp.SetDialogVariable('hub-title-bar-caption', $.Localize(bHasActualCapsulesForPurchase ? '#mainmenu_major_hub' : '#mainmenu_major_hub_no_items'));
        _m_cp.SetHasClass('can-sell-items', bHasActualCapsulesForPurchase);
    }
    function OpenMajorHub() {
        UiToolkitAPI.ShowCustomLayoutPopupParameters('id-popup-major-hub', 'file://{resources}/layout/popups/popup_major_hub.xml', 'eventid=' + (g_ActiveTournamentInfo.eventid));
    }
    {
        _Init();
        $.RegisterForUnhandledEvent('PanoramaComponent_MyPersona_GcLogonNotificationReceived', _Init);
        $.RegisterForUnhandledEvent('PanoramaComponent_MyPersona_UpdateConnectionToGC', _Init);
        $.RegisterForUnhandledEvent('PanoramaComponent_Store_PriceSheetChanged', _Init);
    }
})(MainMenuMajorTile || (MainMenuMajorTile = {}));
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoibWFpbm1lbnVfbWFqb3JfdGlsZS5qcyIsInNvdXJjZVJvb3QiOiIiLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uL2NvbnRlbnQvY3Nnby9wYW5vcmFtYS9zY3JpcHRzL21haW5tZW51X21ham9yX3RpbGUudHMiXSwibmFtZXMiOltdLCJtYXBwaW5ncyI6IjtBQUFBLGtDQUFrQztBQUNsQyw4Q0FBOEM7QUFDOUMsMkVBQTJFO0FBQzNFLHlFQUF5RTtBQUV6RSxJQUFVLGlCQUFpQixDQTBFMUI7QUExRUQsV0FBVSxpQkFBaUI7SUFFMUIsTUFBTSxLQUFLLEdBQUcsQ0FBQyxDQUFDLGVBQWUsRUFBRSxDQUFDO0lBRWxDLFNBQVMsS0FBSztRQUViLElBQUksUUFBUSxHQUFZLElBQUksQ0FBQztRQUk3QixJQUFLLENBQUMsWUFBWSxDQUFDLGVBQWUsRUFBRTtZQUNuQyxRQUFRLEdBQUcsS0FBSyxDQUFDO2FBQ2IsSUFBSyxXQUFXLENBQUMsNkJBQTZCLEVBQUU7WUFDcEQsUUFBUSxHQUFHLEtBQUssQ0FBQzthQUNiLElBQUssQ0FBQyxRQUFRLENBQUMscUJBQXFCLENBQUUsWUFBWSxDQUFDLGlDQUFpQyxDQUFFLDZCQUE2QixDQUFFLENBQUMsQ0FBRSxDQUFFLENBQUMsQ0FBVyxFQUFFLENBQUMsQ0FBQyxFQUFFLENBQUMsRUFBRSxFQUFFLENBQUU7WUFDdkosUUFBUSxHQUFHLEtBQUssQ0FBQztRQUVaLEtBQUssQ0FBQyxXQUFXLENBQUUsUUFBUSxFQUFFLENBQUMsUUFBUSxDQUFFLENBQUM7UUFDL0MsSUFBSyxDQUFDLFFBQVE7WUFDYixPQUFPO1FBRVIsS0FBSyxDQUFDLHFCQUFxQixDQUFFLHVCQUF1QixDQUFFLENBQUMsYUFBYSxDQUFFLFlBQVksRUFBRSxZQUFZLENBQUUsQ0FBQztRQUNuRyxLQUFLLENBQUMsV0FBVyxDQUFFLFFBQVEsR0FBRyxzQkFBc0IsQ0FBQyxPQUFPLENBQUMsUUFBUSxFQUFFLEVBQUUsSUFBSSxDQUFDLENBQUM7UUFFOUUsS0FBSyxDQUFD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