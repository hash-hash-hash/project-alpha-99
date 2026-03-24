"use strict";
/// <reference path="csgo.d.ts" />
/// <reference path="common/formattext.ts" />
/// <reference path="common/iteminfo.ts" />
/// <reference path="common/store_items.ts" />
/// <reference path="common/prime_button_action.ts" />
/// <reference path="itemtile_store.ts" />
/// <reference path="xpshop.ts" />
/// <reference path="generated/items_event_current_generated_store.d.ts" />
/// <reference path="popups/popup_acknowledge_item.ts" />
var MainMenuStore;
(function (MainMenuStore) {
    const _m_cp = $.GetContextPanel();
    let _m_activePanelId = '';
    let _m_pagePrefix = 'id-store-page-';
    let _m_inventoryUpdatedHandler;
    function ReadyForDisplay() {
        if (!ConnectedToGcCheck()) {
            return;
        }
        _m_inventoryUpdatedHandler = $.RegisterForUnhandledEvent('PanoramaComponent_MyPersona_InventoryUpdated', InventoryUpdated);
        if (_m_activePanelId === '' ||
            !_m_activePanelId ||
            (StoreItems.GetStoreItems().coupon && StoreItems.GetStoreItems().coupon.length < 1)) {
            StoreItems.MakeStoreItemList();
        }
        ShowPrimePanelOnHomePage();
        MakeTabsBtnsFromStoreData();
        let openToSection = _m_cp.GetAttributeString('set-active-section', '');
        if (_m_activePanelId === '' || !_m_activePanelId || openToSection !== '') {
            SetDefaultTab(openToSection);
        }
        else {
            NavigateToTab(_m_activePanelId);
        }
        AccountWalletUpdated();
    }
    let jsAcknowledgeDelayHandle = null;
    function InventoryUpdated() {
        const aNewItems = AcknowledgeItems.GetItems().filter(item => (item.pickuptype
            && ['xpshopredeem', 'quest_reward'].includes(item.pickuptype)));
        if (aNewItems.length > 0) {
            jsAcknowledgeDelayHandle = null;
            jsAcknowledgeDelayHandle = $.Schedule(1.5, () => {
                $.DispatchEvent('ShowAcknowledgePopup', '', '');
                $.DispatchEvent('UpdateXpShop');
            });
        }
        else {
            $.DispatchEvent('UpdateXpShop');
        }
        ShowPrimePanelOnHomePage();
    }
    function UnreadyForDisplay() {
        if (jsAcknowledgeDelayHandle) {
            $.CancelScheduled(jsAcknowledgeDelayHandle);
            jsAcknowledgeDelayHandle = null;
        }
        $.DispatchEvent('UpdateXpShop');
        if (_m_inventoryUpdatedHandler) {
            $.UnregisterForUnhandledEvent('PanoramaComponent_MyPersona_InventoryUpdated', _m_inventoryUpdatedHandler);
            _m_inventoryUpdatedHandler = null;
        }
    }
    function ConnectedToGcCheck() {
        if (!MyPersonaAPI.IsInventoryValid() || !MyPersonaAPI.IsConnectedToGC()) {
            UiToolkitAPI.ShowGenericPopupOk($.Localize('#SFUI_SteamConnectionErrorTitle'), $.Localize('#SFUI_Steam_Error_LinkUnexpected'), '', () => $.DispatchEvent('HideContentPanel'));
            return false;
        }
        return true;
    }
    function ShowPrimePanelOnHomePage() {
        let bHasPrime = FriendsListAPI.GetFriendPrimeEligible(MyPersonaAPI.GetXuid());
        let elUpsellPanel = $.GetContextPanel().FindChildInLayoutFile('id-prime-background');
        elUpsellPanel.SetHasClass('hidden', bHasPrime);
        if (!bHasPrime) {
            PrimeButtonAction.SetUpPurchaseBtn(_m_cp.FindChildInLayoutFile('id-store-buy-prime'));
        }
        $.GetContextPanel().FindChildInLayoutFile('id-rewards-background').SetHasClass('hidden', !bHasPrime);
    }
    function SetDefaultTab(openToSection) {
        let navBtn = null;
        if (openToSection !== '') {
            navBtn = _m_cp.FindChildInLayoutFile(openToSection);
            _m_cp.SetAttributeString('set-active-section', '');
        }
        else if (_m_activePanelId === '' || !_m_activePanelId) {
            navBtn = _m_cp.FindChildInLayoutFile('id-store-nav-home');
        }
        if (navBtn) {
            $.DispatchEvent("Activated", navBtn, "mouse");
        }
    }
    function NavigateToTab(panelId, keyType = '') {
        if (keyType) {
            panelId = _m_pagePrefix + keyType;
        }
        if (_m_activePanelId !== panelId) {
            if (panelId === _m_pagePrefix + 'home') {
                UpdateItemsInHomeSection('coupon', 'id-store-popular-items', 6);
                UpdateItemsInHomeSection('tournament', 'id-store-tournament-items', 4);
            }
            else {
                MakePageFromStoreData(keyType);
                if (panelId === _m_pagePrefix + 'xpshop') {
                    $.DispatchEvent('UpdateXpShop');
                }
            }
            if (_m_activePanelId) {
                _m_cp.FindChildInLayoutFile(_m_activePanelId).SetHasClass('Active', false);
            }
            _m_activePanelId = panelId;
            let activePanel = _m_cp.FindChildInLayoutFile(panelId);
            activePanel.SetHasClass('Active', true);
        }
    }
    MainMenuStore.NavigateToTab = NavigateToTab;
    function UpdateItemsInHomeSection(catagory, parentId, numItemsToShow) {
        let elPanel = _m_cp.FindChildInLayoutFile(parentId);
        let elParent = _m_cp.FindChildInLayoutFile('id-store-home-section-' + catagory);
        elParent.style.backgroundImage = 'url("file://{images}/backgrounds/store_home_' + catagory + '.psd")';
        elParent.style.backgroundPosition = '50% 50%';
        elParent.style.backgroundSize = 'cover';
        if (catagory === 'tournament') {
            elParent.SetDialogVariable('tournament-name', $.Localize("#store_nav_tournament_" + g_ActiveTournamentInfo.eventid));
        }
        let oItemsByCategory = StoreItems.GetStoreItems();
        let aItemsList = oItemsByCategory[catagory];
        if (aItemsList.length < 1) {
            elParent.visible = false;
            return;
        }
        elParent.visible = true;
        for (let i = 0; i < numItemsToShow; i++) {
            let elTile = elPanel.FindChildInLayoutFile('home-' + catagory + '-' + i);
            if (!elTile) {
                elTile = $.CreatePanel("Button", elPanel, 'home-' + catagory + '-' + i);
                elTile.BLoadLayout('file://{resources}/layout/itemtile_store.xml', false, false);
            }
            UpdateItem(elTile, catagory, i);
        }
    }
    function MakeTabsBtnsFromStoreData() {
        let elParent = _m_cp.FindChildInLayoutFile('id-store-lister-tabs');
        let oItemsByCategory = StoreItems.GetStoreItems();
        for (let [key, value] of Object.entries(oItemsByCategory)) {
            let panelIdString = 'id-store-nav-' + key;
            let elButton = elParent.FindChildInLayoutFile(panelIdString);
            if (value.length > 0 && !elButton) {
                elButton = $.CreatePanel('RadioButton', elParent, panelIdString, {
                    group: 'store-top-nav',
                    class: 'content-navbar__tabs__btn'
                });
                let btnString = key === 'tournament' ?
                    `#store_nav_${key}_${g_ActiveTournamentInfo.eventid}` :
                    `#store_nav_${key}`;
                $.CreatePanel('Label', elButton, '', {
                    text: btnString
                });
                elButton.SetPanelEvent('onactivate', () => {
                    NavigateToTab(_m_pagePrefix + key, key);
                });
            }
        }
        let elButton = elParent.FindChildInLayoutFile('id-store-nav-xpshop');
        if (!elButton) {
            let nTrack = MissionsAPI.GetSeasonalOperationXpShopIndex();
            let nNewItemCount = 0;
            if (nTrack > 0) {
                let nCount = MissionsAPI.GetSeasonalOperationRedeemableGoodsCount(nTrack);
                for (let i = 0; i < nCount; i++) {
                    if (nNewItemCount > 0) {
                        break;
                    }
                    let ShopEntry = {
                        item_name: "",
                        ui_show_new_tag: ""
                    };
                    ShopEntry.ui_show_new_tag = MissionsAPI.GetSeasonalOperationRedeemableGoodsSchema(nTrack, i, 'ui_show_new_tag');
                    if (XpShop.ShouldShowNewTagForShopEntry(ShopEntry)) {
                        nNewItemCount++;
                    }
                }
            }
            elButton = $.CreatePanel('RadioButton', elParent, 'id-store-nav-xpshop', {
                group: 'store-top-nav',
                class: 'content-navbar__tabs__btn'
            });
            $.CreatePanel('Label', elButton, '', {
                text: '#store_tab_xpshop'
            });
            if (nNewItemCount > 0) {
                elButton.SetDialogVariableInt('new-count', nNewItemCount);
                $.CreatePanel('Label', elButton, '', {
                    class: 'content-navbar__tabs__btn-new', text: '#xpshop_new_items:f'
                });
            }
            elButton.SetPanelEvent('onactivate', () => {
                NavigateToTab(_m_pagePrefix + 'xpshop', 'xpshop');
            });
        }
    }
    function MakePageFromStoreData(typeKey) {
        let panelIdString = _m_pagePrefix + typeKey;
        let elParent = _m_cp.FindChildInLayoutFile('id-store-pages');
        let elPanel = elParent.FindChildInLayoutFile(panelIdString);
        if (!elPanel) {
            if (typeKey === 'xpshop') {
                elPanel = $.CreatePanel('Panel', elParent, panelIdString, {});
                elPanel.BLoadLayout("file://{resources}/layout/xpshop.xml", false, false);
            }
            else {
                elPanel = $.CreatePanel('JSDelayLoadList', elParent, panelIdString, {
                    class: 'store-dynamic-lister',
                    itemwidth: "178px",
                    itemheight: "280px",
                    spacersize: "4px",
                    spacerperiod: "4px"
                });
                UpdateDynamicLister(elPanel, typeKey);
            }
        }
    }
    function UpdateDynamicLister(elList, typeKey) {
        let oItemsByCategory = StoreItems.GetStoreItems();
        let aItemsList = oItemsByCategory[typeKey];
        elList.SetLoadListItemFunction((parent, nPanelIdx, reusePanel) => {
            if (!reusePanel || !reusePanel.IsValid()) {
                reusePanel = $.CreatePanel("Button", elList, aItemsList[nPanelIdx].id);
                reusePanel.BLoadLayout('file://{resources}/layout/itemtile_store.xml', false, false);
            }
            UpdateItem(reusePanel, typeKey, nPanelIdx);
            return reusePanel;
        });
        elList.UpdateListItems(aItemsList.length);
    }
    function UpdateItem(elPanel, typeKey, idx) {
        let oItemData = StoreItems.GetStoreItemData(typeKey, idx);
        ItemTileStore.Init(elPanel, oItemData);
    }
    function GotoStorePage(location) {
        let navBtn = _m_cp.FindChildInLayoutFile(location);
        $.DispatchEvent("Activated", navBtn, "mouse");
        navBtn.checked = true;
    }
    MainMenuStore.GotoStorePage = GotoStorePage;
    function AccountWalletUpdated() {
        var elBalance = _m_cp.FindChildInLayoutFile('id-store-nav-wallet');
        if ((MyPersonaAPI.GetLauncherType() === 'perfectworld') && (MyPersonaAPI.GetSteamType() !== 'china')) {
            elBalance.RemoveClass('hidden');
            elBalance.text = '#Store_SteamChina_Wallet';
            return;
        }
        var balance = (MyPersonaAPI.GetLauncherType() === 'perfectworld') ? StoreAPI.GetAccountWalletBalance() : '';
        if (balance === '' || balance === undefined || balance === null) {
            elBalance.AddClass('hidden');
        }
        else {
            elBalance.SetDialogVariable('balance', balance);
            elBalance.RemoveClass('hidden');
        }
    }
    {
        ReadyForDisplay();
        let elJsStore = $('#JsMainMenuStore');
        $.RegisterEventHandler('ReadyForDisplay', elJsStore, ReadyForDisplay);
        $.RegisterEventHandler('UnreadyForDisplay', elJsStore, UnreadyForDisplay);
        $.RegisterForUnhandledEvent('PanoramaComponent_Store_AccountWalletUpdated', AccountWalletUpdated);
        $.RegisterForUnhandledEvent('PanoramaComponent_Store_PriceSheetChanged', ReadyForDisplay);
    }
})(MainMenuStore || (MainMenuStore = {}));
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoibWFpbm1lbnVfc3RvcmVfZnVsbHNjcmVlbi5qcyIsInNvdXJjZVJvb3QiOiIiLCJzb3VyY2VzIjpbIi4uLy4uLy4uLy4uL2NvbnRlbnQvY3Nnby9wYW5vcmFtYS9zY3JpcHRzL21haW5tZW51X3N0b3JlX2Z1bGxzY3JlZW4udHMiXSwibmFtZXMiOltdLCJtYXBwaW5ncyI6IjtBQUFBLGtDQUFrQztBQUNsQyw2Q0FBNkM7QUFDN0MsMkNBQTJDO0FBQzNDLDhDQUE4QztBQUM5QyxzREFBc0Q7QUFDdEQsMENBQTBDO0FBQzFDLGtDQUFrQztBQUNsQywyRUFBMkU7QUFDM0UseURBQXlEO0FBRXpELElBQVUsYUFBYSxDQTZZdEI7QUE3WUQsV0FBVSxhQUFhO0lBRXRCLE1BQU0sS0FBSyxHQUFZLENBQUMsQ0FBQyxlQUFlLEVBQUUsQ0FBQztJQUMzQyxJQUFJLGdCQUFnQixHQUFXLEVBQUUsQ0FBQztJQUNsQyxJQUFJLGFBQWEsR0FBRyxnQkFBZ0IsQ0FBQztJQUNyQyxJQUFJLDBCQUF5QyxDQUFDO0lBRTlDLFNBQVMsZUFBZTtRQUd2QixJQUFLLENBQUMsa0JBQWtCLEVBQUUsRUFDMUI7WUFDQyxPQUFPO1NBQ1A7UUFFRCwwQkFBMEIsR0FBRyxDQUFDLENBQUMseUJBQXlCLENBQUUsOENBQThDLEVBQUUsZ0JBQWdCLENBQUUsQ0FBQztRQUU3SCxJQUFLLGdCQUFnQixLQUFLLEVBQUU7WUFDM0IsQ0FBQyxnQkFBZ0I7WUFDakIsQ0FBRSxVQUFVLENBQUMsYUFBYSxFQUFFLENBQUMsTUFBTSxJQUFJLFVBQVUsQ0FBQyxhQUFhLEVBQUUsQ0FBQyxNQUFPLENBQUMsTUFBTSxHQUFHLENBQUMsQ0FBRSxFQUN2RjtZQUNDLFVBQVUsQ0FBQyxpQkFBaUIsRUFBRSxDQUFDO1NBQy9CO1FBR0Qsd0JBQXdCLEVBQUUsQ0FBQztRQUMzQix5QkFBeUIsRUFBRSxDQUFDO1FBRzVCLElBQUksYUFBYSxHQUFHLEtBQUssQ0FBQyxrQkFBa0IsQ0FBRSxvQkFBb0IsRUFBRSxFQUFFLENBQUUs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