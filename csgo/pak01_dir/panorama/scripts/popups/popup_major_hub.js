"use strict";
/// <reference path="../csgo.d.ts" />
/// <reference path="../common/licenseutil.ts" />
/// <reference path="../common/eventutil.ts" />
/// <reference path="../common/store_items.ts" />
/// <reference path="../generated/items_event_current_generated_store.d.ts" />
/// <reference path="../generated/items_event_current_generated_store.ts" />
/// <reference path="../popups/popup_acknowledge_item.ts" />
/// <reference path="../itemtile_store.ts" />
/// <reference path="../tournaments/predictions_timer.ts" />
/// <reference path="../tournaments/predictions_group_stage.ts" />
/// <reference path="../tournaments/predictions_bracket_stage.ts" />
var PopupMajorHub;
(function (PopupMajorHub) {
    const _m_cp = $.GetContextPanel();
    const _m_elPickemPages = _m_cp.FindChildInLayoutFile('id-pickem-pages');
    let _m_timeoutHandle;
    let _m_eventId;
    let _m_tournamentId;
    let _m_inventoryUpdatedHandler;
    let m_selectedPage;
    let m_setDefaultTab;
    let m_redeemAvailable = 0;
    let m_oPageData = {};
    m_oPageData.hasAlreadyInit = [];
    function ClosePopup() {
        m_oPageData.hasAlreadyInit.forEach(id => {
            let elPage = _m_elPickemPages.FindChild(id);
            if (elPage && elPage.IsValid()) {
                let elBtn = elPage.FindChildInLayoutFile('id-predictions-apply-btn').FindChild('id-apply-btn');
                if (elBtn.enabled) {
                    elBtn.AddClass('activated-by-program');
                    $.DispatchEvent("Activated", elBtn, "program");
                }
            }
        });
        PopupMajorHub.DeleteDragItem();
        $.DispatchEvent('CSGOPlaySoundEffect', 'inventory_inspect_close', 'MOUSE');
        _m_cp.SetReadyForDisplay(false);
        $.DispatchEvent('UIPopupButtonClicked', '');
        $.DispatchEvent('ContextMenuEvent', '');
        UiToolkitAPI.HideTextTooltip();
    }
    PopupMajorHub.ClosePopup = ClosePopup;
    function LeaderboardPopup() {
        UiToolkitAPI.ShowCustomLayoutPopupParameters('', 'file://{resources}/layout/popups/popup_leaderboards.xml', 'type=official_leaderboard_pickem_' + g_ActiveTournamentInfo.location + '_team.friends' +
            '&' + 'titleoverride=#CSGO_PickEm_Leaderboard_Title' +
            '&' + 'points-title=#tournament_coin_completed_challenges' +
            '&' + 'popup-style=major-hub-popup-leaderboard' +
            '&' + 'eventid=' + _m_eventId);
    }
    PopupMajorHub.LeaderboardPopup = LeaderboardPopup;
    function Init() {
        let eventId = $.GetContextPanel().GetAttributeString('eventid', '') ? parseInt($.GetContextPanel().GetAttributeString('eventid', '')) : -1;
        if (eventId < 0) {
            ClosePopup();
            return;
        }
        ReadyForDisplay();
    }
    PopupMajorHub.Init = Init;
    function ReadyForDisplay() {
        if (!MyPersonaAPI.IsConnectedToGC()) {
            ClosePopup();
            return;
        }
        let restrictions = LicenseUtil.GetCurrentLicenseRestrictions();
        if (restrictions) {
            ClosePopup();
            return;
        }
        if (!_m_inventoryUpdatedHandler) {
            _m_inventoryUpdatedHandler = $.RegisterForUnhandledEvent('PanoramaComponent_MyPersona_InventoryUpdated', OnInventoryUpdated);
        }
        let eventId = $.GetContextPanel().GetAttributeString('eventid', '') ? parseInt($.GetContextPanel().GetAttributeString('eventid', '')) : -1;
        if (eventId < 0) {
            return;
        }
        _m_eventId = eventId;
        SavePicksButton._m_eventId = eventId;
        _m_tournamentId = 'tournament:' + _m_eventId;
        if (_m_eventId > 22) {
            _m_cp.SetHasClass('major-' + _m_eventId, true);
        }
        SetUpHubBasedOnEventId();
    }
    function UnreadyForDisplay() {
        if (_m_inventoryUpdatedHandler) {
            $.UnregisterForUnhandledEvent('PanoramaComponent_MyPersona_InventoryUpdated', _m_inventoryUpdatedHandler);
            _m_inventoryUpdatedHandler = null;
        }
    }
    function SetUpHubBasedOnEventId() {
        _UpdateTournamentTitle();
        _UpdateChallenges();
        _SetUpSpray();
        _SetBackgroundImages();
        let bItemsForSale = _ItemsForSale();
        _m_cp.SetHasClass('no-items-on-sale', !bItemsForSale);
        if (bItemsForSale) {
            _UpdateSouvenirSection(bItemsForSale);
            _UpdateStoreTiles();
        }
        else {
            _UpdateSouvenirSection(bItemsForSale);
        }
        LoadPickEmData();
        SetUpTournamentControlRoom();
        InitializeEmbeddedLeaderboard();
    }
    function SetUpTournamentControlRoom() {
        var elBtn = _m_cp.FindChildInLayoutFile('JsTournamentOperatorBtn');
        var bCanControl = false;
        if (MyPersonaAPI.GetMyOfficialTournamentName() &&
            g_ActiveTournamentInfo.eventid === _m_eventId) {
            bCanControl = true;
            elBtn.SetPanelEvent('onactivate', function () {
                UiToolkitAPI.ShowCustomLayoutPopupParameters('', 'file://{resources}/layout/popups/popup_tournament_controlroom.xml', 'type=matches' +
                    '&' + 'eventid=tournament:' + _m_eventId +
                    '&' + 'titleoverride=#Control');
            });
        }
        elBtn.SetHasClass('hidden', !bCanControl);
    }
    function InitializeEmbeddedLeaderboard() {
        let elLeaderboard = _m_cp.FindChildInLayoutFile('id-leaderboard');
        if (elLeaderboard && elLeaderboard.BHasClass('hidden')) {
            elLeaderboard.SetAttributeString("type", 'official_leaderboard_pickem_' + g_ActiveTournamentInfo.location + '_team.friends');
            elLeaderboard.SetAttributeString("titleoverride", '#CSGO_TournamentHub_FriendsCoinLeaderboards');
            elLeaderboard.SetAttributeString("points-title", '#tournament_coin_completed_challenges');
            elLeaderboard.SetAttributeInt("limitrows", 4);
            elLeaderboard.BLoadLayout('file://{resources}/layout/popups/popup_leaderboards.xml', true, false);
            elLeaderboard.RemoveClass('hidden');
            elLeaderboard.AddClass('leaderboard_embedded');
            elLeaderboard.RemoveClass('Hidden');
        }
    }
    function SetDefaultTab() {
        let passItemId = InventoryAPI.GetActiveTournamentCoinItemId(_m_eventId * -1);
        let coinItemId = InventoryAPI.GetActiveTournamentCoinItemId(_m_eventId);
        if ((!coinItemId || coinItemId === '0') && (passItemId && passItemId !== '0') && !m_setDefaultTab)
            OpenPassActivate(passItemId);
        let elLastActiveSection;
        for (let i = g_ActiveTournamentInfo.num_stages_with_swiss; i >= 0; --i) {
            let sectionId = PredictionsAPI.GetEventSectionIDByIndex(_m_tournamentId, i);
            if (PredictionsAPI.GetSectionIsActive(_m_tournamentId, sectionId) === true) {
                let elNavBtn = _m_cp.FindChildInLayoutFile('id-pickem-nav-stage' + i);
                if (elNavBtn && elNavBtn.IsValid()) {
                    elNavBtn.SetHasClass('active', true);
                    elLastActiveSection = elNavBtn;
                }
                else {
                    elNavBtn.SetHasClass('active', false);
                }
            }
        }
        if (elLastActiveSection && elLastActiveSection.IsValid()) {
            $.DispatchEvent("Activated", elLastActiveSection, "mouse");
        }
        else {
            let elNavBtn = _m_cp.FindChildInLayoutFile('id-pickem-nav-stage' + g_ActiveTournamentInfo.num_stages_with_swiss);
            $.DispatchEvent("Activated", elNavBtn, "mouse");
        }
        m_setDefaultTab = true;
        return;
    }
    function _UpdateTournamentTitle() {
        _m_cp.SetDialogVariable('tournament_name', $.Localize('#CSGO_Tournament_Event_NameShort_' + _m_eventId));
        _m_cp.FindChildInLayoutFile('id-major-logo').SetImage('file://{images}/tournaments/events/tournament_logo_' + _m_eventId + '.svg');
    }
    function _SetBackgroundImages() {
        if (!_m_eventId)
            return;
        let bgImage = "url( 'file://{images}/tournaments/backgrounds/pickem_bg_" + _m_eventId + ".png')";
        if (_m_eventId !== 24) {
            _m_cp.FindChildInLayoutFile('id-graffiti-block').style.backgroundImage = bgImage;
            _m_cp.FindChildInLayoutFile('id-graffiti-block').SetHasClass('major-background-size', true);
            _m_cp.FindChildInLayoutFile('id-major-store-block').style.backgroundImage = bgImage;
            _m_cp.FindChildInLayoutFile('id-major-store-block').SetHasClass('major-background-size', true);
        }
        else {
            _m_cp.FindChildInLayoutFile('id-major-store').style.backgroundImage = bgImage;
            _m_cp.FindChildInLayoutFile('id-major-store').SetHasClass('major-background-size', true);
        }
        _m_cp.FindChildInLayoutFile('id-challenges-block').style.backgroundImage = bgImage;
        _m_cp.FindChildInLayoutFile('id-challenges-block').SetHasClass('major-background-size', true);
    }
    function _UpdateSouvenirSection(bItemsForSale) {
        if (_m_eventId === g_ActiveTournamentInfo.eventid) {
            let elDesc = _m_cp.FindChildInLayoutFile('id-major-hub-souvenir-desc');
            elDesc.visible = true;
            if (bItemsForSale) {
                let idForCharges = InventoryAPI.GetFauxItemIDFromDefAndPaintIndex(g_ActiveTournamentInfo.itemid_charge, 0);
                if (StoreAPI.GetStoreItemSalePrice(idForCharges, 1, '')) {
                    _m_cp.SetDialogVariable('souvenir_price', StoreAPI.GetStoreItemSalePrice(idForCharges, 1, ''));
                }
                elDesc.SetDialogVariable('souvenir_package_desc', $.Localize('#major_hub_souvenir_package_desc', _m_cp));
            }
            else if (m_redeemAvailable && m_redeemAvailable > 0) {
                elDesc.SetDialogVariable('souvenir_package_desc', $.Localize('#major_hub_souvenir_package_desc_no_price', _m_cp));
            }
            else {
                elDesc.visible = false;
            }
        }
        _m_cp.SetDialogVariable('souvenir_package', $.Localize('#CSGO_crate_' + g_ActiveTournamentInfo.location + '_promo'));
        SetupSouvenirMap();
    }
    function SetupSouvenirMap() {
    }
    function _UpdateStoreTiles() {
        let elStore = _m_cp.FindChildInLayoutFile('id-major-store-block');
        if (StoreItems.GetStoreItems().coupon && StoreItems.GetStoreItems().coupon.length < 1) {
            StoreItems.MakeStoreItemList();
            elStore.SetHasClass('no-store', false);
        }
        else {
            elStore.SetHasClass('no-store', true);
        }
        let oItemsByCategory = StoreItems.GetStoreItems();
        let aItemsList = oItemsByCategory['tournament'];
        let elParent = $.GetContextPanel().FindChildInLayoutFile('id-major-items');
        for (let i = 0; i < aItemsList.length; i++) {
            let oItemData = StoreItems.GetStoreItemData('tournament', i);
            let elTile = elParent.FindChildInLayoutFile('major-hub-item-' + i);
            if (!elTile && !oItemData.hasOwnProperty('isTournamentPass')) {
                elTile = $.CreatePanel("Button", elParent, 'major-hub-item-' + i);
                elTile.BLoadLayout('file://{resources}/layout/itemtile_store.xml', false, false);
            }
            if (!oItemData.hasOwnProperty('isTournamentPass')) {
                ItemTileStore.Init(elTile, oItemData);
            }
        }
    }
    function _ItemsForSale() {
        var tournamentEventId = NewsAPI.GetActiveTournamentEventID();
        if (tournamentEventId === 0)
            return false;
        if (g_ActiveTournamentInfo.eventid !== tournamentEventId)
            return false;
        for (let i = 0; i < g_ActiveTournamentStoreLayout.length; ++i) {
            if ('' !== StoreAPI.GetStoreItemSalePrice(InventoryAPI.GetFauxItemIDFromDefAndPaintIndex(g_ActiveTournamentStoreLayout[i][0], 0), 1, ''))
                return true;
        }
        return false;
    }
    ;
    function _UpdateChallenges() {
        let tournamentCoinItemId = InventoryAPI.GetActiveTournamentCoinItemId(_m_eventId);
        let bHasActiveCoin = true;
        if (!tournamentCoinItemId || tournamentCoinItemId === '0') {
            bHasActiveCoin = false;
            tournamentCoinItemId = InventoryAPI.GetFauxItemIDFromDefAndPaintIndex(g_ActiveTournamentInfo.itemid_coins[0], 0);
        }
        let nCampaignID = InventoryAPI.GetItemAttributeValue(tournamentCoinItemId, "campaign id");
        let numTotalChallenges = InventoryAPI.GetCampaignNodeCount(nCampaignID);
        let nPointsEarned = 0;
        let arrMissions = [];
        for (let i = 0; i < numTotalChallenges; ++i) {
            let nMissionNodeID = InventoryAPI.GetCampaignNodeIDbyIndex(nCampaignID, i);
            let strNodeState = InventoryAPI.GetCampaignNodeState(nCampaignID, nMissionNodeID, tournamentCoinItemId, true);
            nPointsEarned = strNodeState === "complete" ? ++nPointsEarned : nPointsEarned;
            let nQuestID = InventoryAPI.GetCampaignNodeQuestID(nCampaignID, nMissionNodeID);
            ;
            let strFauxQuestItem = InventoryAPI.GetQuestItemIDFromQuestID(nQuestID);
            let strQuestIcon = InventoryAPI.GetQuestIcon(strFauxQuestItem);
            let strQuestName = InventoryAPI.GetItemName(strFauxQuestItem);
            let oChallenge = {
                idx: i,
                text: strQuestName,
                isComplete: strNodeState === "complete",
                isDisqualified: strNodeState === 'disqualified',
                icon: (!bHasActiveCoin || (strNodeState === 'disqualified')) ? 'locked' :
                    (strQuestIcon === 'watchem') ? 'watch' :
                        (strQuestIcon === 'pickem') ? 'trophy' :
                            strQuestIcon,
            };
            arrMissions.push(oChallenge);
        }
        let counter = 0;
        arrMissions.forEach(oChallenge => { if (oChallenge.isDisqualified) {
            oChallenge.idx = counter++;
            _CreateUpdateChallenge(oChallenge);
        } });
        arrMissions.forEach(oChallenge => { if (!oChallenge.isDisqualified) {
            oChallenge.idx = counter++;
            _CreateUpdateChallenge(oChallenge);
        } });
        _m_cp.SetHasClass('no-active-coin', !bHasActiveCoin);
        if (bHasActiveCoin) {
            _SetPoints(nPointsEarned, tournamentCoinItemId);
            _SetThresholdText(nPointsEarned, numTotalChallenges, tournamentCoinItemId);
            _RedemptionChargesRemaining(tournamentCoinItemId);
            _m_cp.FindChildInLayoutFile('id-major-hub-coin-model').SetActiveItem(0);
            _m_cp.FindChildInLayoutFile('id-major-hub-coin-model').SetItemItemId(tournamentCoinItemId, '');
            _m_cp.FindChildInLayoutFile('id-major-hub-coin-model').SetPanelEvent('onactivate', () => {
                $.DispatchEvent("InventoryItemPreview", tournamentCoinItemId, '');
            });
        }
        else {
            let passIndex = g_ActiveTournamentInfo.itemid_pass;
            let passId = InventoryAPI.GetFauxItemIDFromDefAndPaintIndex(passIndex, 0);
            _m_cp.FindChildInLayoutFile('id-pass-upsell-image').itemid = passId;
            let coinIndex = g_ActiveTournamentInfo.itemid_coins[0];
            let coinId = InventoryAPI.GetFauxItemIDFromDefAndPaintIndex(coinIndex, 0);
            _m_cp.FindChildInLayoutFile('id-pass-upsell-image-coin').itemid = coinId;
            _SetPassBtnAction();
        }
    }
    function _CreateUpdateChallenge(oChallenge) {
        var elList = _m_cp.FindChildInLayoutFile('id-major-challenges');
        var elChallenge = _m_cp.FindChildInLayoutFile('id-major-challenge-' + oChallenge.idx);
        if (!elChallenge) {
            elChallenge = $.CreatePanel("Panel", elList, 'id-major-challenge-' + oChallenge.idx);
            elChallenge.BLoadLayoutSnippet("major-challenge");
        }
        _UpdateChallenge(elChallenge, oChallenge);
    }
    function _UpdateChallenge(elChallenge, oChallenge) {
        let elIcon = elChallenge.FindChildInLayoutFile('id-major-challenge-icon');
        elChallenge.SetDialogVariable('challenge_desc', oChallenge.text);
        let iconPath = oChallenge.isComplete ? 'file://{images}/icons/ui/check.svg' :
            oChallenge.isDisqualified ? 'file://{images}/icons/ui/cancel.svg' :
                'file://{images}/icons/ui/' + oChallenge.icon + '.svg';
        elIcon.SetImage(iconPath);
        elChallenge.SetHasClass('complete', oChallenge.isComplete);
        elChallenge.SetHasClass('disqualified', !oChallenge.isComplete && oChallenge.isDisqualified);
    }
    function _SetPoints(nPointsEarned, tournamentCoinItemId) {
        _m_cp.SetDialogVariableInt('challenges_complete', nPointsEarned);
        let coinLevel = InventoryAPI.GetItemAttributeValue(tournamentCoinItemId, "upgrade level");
        let style = coinLevel < 1 ? 'bronze' : coinLevel === 1 ? 'silver' : coinLevel > 1 ? 'gold' : 'bronze';
        $.GetContextPanel().FindChildInLayoutFile('id-coin-status-image').AddClass(style);
    }
    var _SetThresholdText = function (nPointsEarned, nTotalChallenges, tournamentCoinItemId) {
        let threshold = InventoryAPI.GetItemAttributeValue(tournamentCoinItemId, "upgrade threshold");
        let sText = (nTotalChallenges - nPointsEarned) === 0 ? '#tournament_coin_completed_challenges' :
            (threshold > nPointsEarned) ? '#tournament_coin_remaining_challenges_token' : '';
        let challengesRemain = threshold - nPointsEarned;
        _m_cp.SetDialogVariableInt('challenges', challengesRemain);
        _m_cp.SetDialogVariable('challenges_status', $.Localize(sText, $.GetContextPanel()));
    };
    var _RedemptionChargesRemaining = function (tournamentCoinItemId) {
        let coinLevel = parseInt(InventoryAPI.GetItemAttributeValue(tournamentCoinItemId, "upgrade level"));
        let coinRedeemsPurchased = parseInt(InventoryAPI.GetItemAttributeValue(tournamentCoinItemId, "operation drops awarded 1"));
        if (coinRedeemsPurchased)
            coinLevel += coinRedeemsPurchased;
        let redeemed = parseInt(InventoryAPI.GetItemAttributeValue(tournamentCoinItemId, "operation drops awarded 0"));
        m_redeemAvailable = coinLevel - redeemed;
        _m_cp.SetDialogVariableInt('redeems', m_redeemAvailable);
        let elPanel = _m_cp.FindChildInLayoutFile('id-coin-status-charges');
        elPanel.visible = m_redeemAvailable > 0;
        let sTooltip = $.Localize('#popup_redeem_souvenir_desc:f', _m_cp);
        elPanel.SetPanelEvent('onmouseover', () => { UiToolkitAPI.ShowTextTooltip('id-coin-status-charges', sTooltip); });
        elPanel.SetPanelEvent('onmouseout', () => { UiToolkitAPI.HideTextTooltip(); });
    };
    var _SetPassBtnAction = function () {
        let btn = _m_cp.FindChildInLayoutFile('id-pass-upsell-btn');
        let passItemId = InventoryAPI.GetActiveTournamentCoinItemId(_m_eventId * -1);
        if ((!passItemId || passItemId === '0')) {
            let bCanPurchasePass = (g_ActiveTournamentInfo.eventid === _m_eventId) &&
                ('' !== StoreAPI.GetStoreItemSalePrice(InventoryAPI.GetFauxItemIDFromDefAndPaintIndex(g_ActiveTournamentStoreLayout[0][0], 0), 1, ''));
            if (bCanPurchasePass) {
                btn.text = '#SFUI_ConfirmBtn_GetPassNow';
                btn.SetPanelEvent('onactivate', () => {
                    var contextMenuPanel = UiToolkitAPI.ShowCustomLayoutContextMenuParameters('', '', 'file://{resources}/layout/context_menus/context_menu_store_linked_items.xml', 'itemids=' + InventoryAPI.GetFauxItemIDFromDefAndPaintIndex(g_ActiveTournamentInfo.itemid_pass, 0) +
                        ',' + InventoryAPI.GetFauxItemIDFromDefAndPaintIndex(g_ActiveTournamentInfo.itemid_pack, 0) +
                        '&' + 'linkedWarning=#tournament_items_notice');
                    contextMenuPanel.AddClass("ContextMenu_NoArrow");
                });
            }
            else {
                btn.text = '';
                btn.visible = false;
                btn.SetPanelEvent('onactivate', () => {
                });
            }
        }
        else {
            btn.text = '#SFUI_ConfirmBtn_ActivatePassNow';
            btn.SetPanelEvent('onactivate', () => {
                InventoryAPI.UseTool(passItemId, '');
            });
        }
    };
    function _SetUpSpray() {
        let tournamentCoinItemId = InventoryAPI.GetActiveTournamentCoinItemId(_m_eventId);
        let elParent = $.GetContextPanel().FindChildInLayoutFile('id-major-store');
        if (!tournamentCoinItemId || tournamentCoinItemId === '0' || g_ActiveTournamentInfo.eventid !== _m_eventId || !g_ActiveTournamentInfo.active) {
            elParent.SetHasClass('graffiti-panel-visible', false);
            return;
        }
        var elImage = $.GetContextPanel().FindChildInLayoutFile('id-tournament-journal-spray');
        elImage.itemid = ItemInfo.GetFauxReplacementItemID(tournamentCoinItemId, 'graffiti');
        var elIBtn = $.GetContextPanel().FindChildInLayoutFile('id-tournament-journal-selectspray-btn');
        elIBtn.SetPanelEvent('onactivate', function () {
            UiToolkitAPI.ShowCustomLayoutPopupParameters('', 'file://{resources}/layout/popups/popup_tournament_select_spray.xml', 'journalid=' + tournamentCoinItemId +
                '&' + 'eventid=' + _m_eventId);
        });
        elParent.SetHasClass('graffiti-panel-visible', true);
    }
    ;
    function NavigateToTab(sectionIndex) {
        let elPage = _m_elPickemPages.FindChild('id-pickem-page-stage' + sectionIndex);
        elPage?.SetHasClass('hidden', m_selectedPage === elPage);
        m_selectedPage?.SetHasClass('hidden', m_selectedPage !== elPage);
        let sectionId = PredictionsAPI.GetEventSectionIDByIndex(_m_tournamentId, sectionIndex);
        let groupId = PredictionsAPI.GetSectionGroupIDByIndex(_m_tournamentId, sectionId, 0);
        m_selectedPage = elPage;
        m_oPageData.panel = elPage;
        m_oPageData.eventId = _m_eventId;
        m_oPageData.tournamentId = _m_tournamentId;
        m_oPageData.sectionId = sectionId;
        m_oPageData.groupId = groupId;
        m_oPageData.sectionIndex = sectionIndex;
        PredictionsTimer.UpdateTimer();
        if ((sectionIndex < g_ActiveTournamentInfo.num_stages_with_swiss) && elPage) {
            PredictionsGroup.Init();
        }
        else {
            PredictionsBracket.Init();
        }
        if (!m_oPageData.hasAlreadyInit.includes(elPage.id)) {
            m_oPageData.hasAlreadyInit.push(elPage.id);
        }
    }
    PopupMajorHub.NavigateToTab = NavigateToTab;
    function GetActivePageData() {
        return m_oPageData;
    }
    PopupMajorHub.GetActivePageData = GetActivePageData;
    function RefreshData() {
        MatchListAPI.Refresh(_m_tournamentId);
    }
    PopupMajorHub.RefreshData = RefreshData;
    function LoadPickEmData() {
        let listState = MatchListAPI.GetState(_m_tournamentId);
        let elLoadingPanel = _m_cp.FindChildInLayoutFile('id-pickem-loading-status');
        if (listState === 'none') {
            MatchListAPI.Refresh(_m_tournamentId);
            _CancelMatchStatsLoadedTimeout();
            _m_cp.SetHasClass('loading', true);
            _m_cp.SetHasClass('timeout', false);
            elLoadingPanel.SetDialogVariable('pickem_loaded_status', $.Localize('#CSGO_Watch_Loading_PickEm'));
        }
        if (listState === 'ready') {
            let isLoaded = PredictionsAPI.GetMyPredictionsLoaded(_m_tournamentId);
            let sectionsCount = PredictionsAPI.GetEventSectionsCount(_m_tournamentId);
            if (!isLoaded || !sectionsCount) {
                _CancelMatchStatsLoadedTimeout();
                _m_timeoutHandle = $.Schedule(5, () => {
                    _m_timeoutHandle = null;
                    elLoadingPanel.SetDialogVariable('pickem_loaded_status', $.Localize('#pickem_apply_timeout'));
                    _m_cp.SetHasClass('timeout', true);
                });
                return;
            }
            _CancelMatchStatsLoadedTimeout();
            _m_cp.SetHasClass('loading', false);
            if (!m_setDefaultTab) {
                $.Schedule(.15, SetDefaultTab);
            }
            else {
                NavigateToTab(m_oPageData.sectionIndex);
            }
            return;
        }
        return;
    }
    function _CancelMatchStatsLoadedTimeout() {
        if (_m_timeoutHandle) {
            $.CancelScheduled(_m_timeoutHandle);
            _m_timeoutHandle = null;
        }
    }
    ;
    function CheckIfPickIsCorrect(sCorrectPicks, userPickTeamID) {
        let aCorrectPicks = sCorrectPicks.split(',');
        return aCorrectPicks.includes(userPickTeamID.toString());
    }
    PopupMajorHub.CheckIfPickIsCorrect = CheckIfPickIsCorrect;
    function IsSectionActive() {
        if (PredictionsAPI.GetSectionIsActive(m_oPageData.tournamentId, m_oPageData.sectionId)) {
            return true;
        }
        return false;
    }
    PopupMajorHub.IsSectionActive = IsSectionActive;
    function IsPreviousSectionActive() {
        if (PredictionsAPI.GetSectionIsActive(m_oPageData.tournamentId, m_oPageData.sectionId - 1)) {
            return true;
        }
        return false;
    }
    PopupMajorHub.IsPreviousSectionActive = IsPreviousSectionActive;
    function GetTeamIcon(teamId) {
        let teamTag = PredictionsAPI.GetTeamTag(teamId);
        return 'file://{images}/tournaments/teams/' + teamTag + '.svg';
    }
    PopupMajorHub.GetTeamIcon = GetTeamIcon;
    function OnInventoryUpdated() {
        _SetUpSpray();
        _UpdateChallenges();
        SavePicksButton.ShowHideNoActivePassWarning(m_oPageData, false);
    }
    function RefreshActivePage() {
        PredictionsTimer.UpdateTimer();
        if (m_oPageData.sectionIndex < g_ActiveTournamentInfo.num_stages_with_swiss) {
            PredictionsGroup.UpdateFromPredictionUploadedEvent();
        }
        else if (m_oPageData.sectionIndex == g_ActiveTournamentInfo.num_stages_with_swiss) {
            PredictionsBracket.UpdateFromPredictionUploadedEvent();
        }
    }
    function ItemAcquired(itemId) {
        let nSouvenir = g_ActiveTournamentInfo;
        let newItemDefName = InventoryAPI.GetItemDefinitionName(itemId);
        let passDef = InventoryAPI.GetItemDefinitionName(InventoryAPI.GetFauxItemIDFromDefAndPaintIndex(g_ActiveTournamentInfo.itemid_pass, 0));
        let passPackDef = InventoryAPI.GetItemDefinitionName(InventoryAPI.GetFauxItemIDFromDefAndPaintIndex(g_ActiveTournamentInfo.itemid_pack, 0));
        if (InventoryAPI.GetItemDefinitionName(itemId) === passDef || InventoryAPI.GetItemDefinitionName(itemId) === passPackDef) {
            AcknowledgeItems.GetItemsByType([passDef, passPackDef], true);
            OpenPassActivate(itemId);
            return;
        }
        Object.entries(nSouvenir.souvenirs).forEach(element => {
            let defName = InventoryAPI.GetItemDefinitionName(InventoryAPI.GetFauxItemIDFromDefAndPaintIndex(element[1], 0));
            if (defName === newItemDefName) {
                $.DispatchEvent('ShowAcknowledgePopup', '', '');
                $.DispatchEvent('HideStoreStatusPanel');
                return;
            }
        });
    }
    function OpenPassActivate(itemId) {
        const elPanel = UiToolkitAPI.ShowCustomLayoutPopup('', 'file://{resources}/layout/popups/popup_capability_decodable.xml');
        let oSettings = {
            item_id: itemId,
            work_type: 'decodeable'
        };
        elPanel.Data().oSettings = oSettings;
    }
    function DeleteDragItem() {
        if (PopupMajorHub.m_elDragImage && PopupMajorHub.m_elDragImage.IsValid()) {
            PopupMajorHub.m_elDragImage.DeleteAsync(0.25);
        }
    }
    PopupMajorHub.DeleteDragItem = DeleteDragItem;
    {
        ReadyForDisplay();
        $.RegisterForUnhandledEvent('PanoramaComponent_MyPersona_GcLogonNotificationReceived', ReadyForDisplay);
        $.RegisterForUnhandledEvent('PanoramaComponent_MyPersona_UpdateConnectionToGC', ReadyForDisplay);
        $.RegisterForUnhandledEvent('PanoramaComponent_MatchList_StateChange', LoadPickEmData);
        $.RegisterForUnhandledEvent('PanoramaComponent_MatchList_PredictionUploaded', RefreshActivePage);
        $.RegisterForUnhandledEvent('PanoramaComponent_Store_PurchaseCompleted', ItemAcquired);
        $.RegisterForUnhandledEvent('OpenInventory', ClosePopup);
        $.RegisterEventHandler('ReadyForDisplay', _m_cp, ReadyForDisplay);
        $.RegisterEventHandler('UnreadyForDisplay', _m_cp, UnreadyForDisplay);
    }
})(PopupMajorHub || (PopupMajorHub = {}));
var SavePicksButton;
(function (SavePicksButton) {
    let _m_timeoutApplyHandle;
    function UpdateBtn(aLocalPicks = []) {
        ResetTimeoutHandle();
        let oPageData = PopupMajorHub.GetActivePageData();
        let elBtn = oPageData.panel.FindChildInLayoutFile('id-predictions-apply-btn').FindChild('id-apply-btn');
        let elWarning = oPageData.panel.FindChildInLayoutFile('id-predictions-apply-btn').FindChild('id-apply-warning');
        elWarning.SetDialogVariable('pass-name', InventoryAPI.GetItemName(InventoryAPI.GetFauxItemIDFromDefAndPaintIndex(g_ActiveTournamentInfo.itemid_pass, 0)));
        let bThisSectionIsNoLongerActive = !PredictionsAPI.GetSectionIsActive(oPageData.tournamentId, oPageData.sectionId);
        if (!PredictionsAPI.GetGroupCanPick(oPageData.tournamentId, oPageData.groupId)) {
            elBtn.enabled = false;
            elBtn.visible = false;
            ShowHideNoActivePassWarning(oPageData, true);
            let elToggleBtn = oPageData.panel.FindChildInLayoutFile('id-predictions-apply-btn').FindChild('id-toggle-correct-btn');
            elToggleBtn.visible = true;
            elToggleBtn.SetPanelEvent('onactivate', () => {
                oPageData.panel.SetHasClass('show-all-correct-picks', !oPageData.panel.BHasClass('show-all-correct-picks'));
            });
            elToggleBtn.checked = bThisSectionIsNoLongerActive;
            oPageData.panel.SetHasClass('show-all-correct-picks', bThisSectionIsNoLongerActive);
            return;
        }
        if (bThisSectionIsNoLongerActive) {
            elBtn.enabled = false;
            elBtn.visible = false;
            ShowHideNoActivePassWarning(oPageData, true);
            return;
        }
        elBtn.visible = true;
        ShowHideNoActivePassWarning(oPageData, false);
        let nCount = (oPageData.sectionIndex >= g_ActiveTournamentInfo.num_stages_with_swiss) ? 7 : PredictionsAPI.GetGroupPicksCount(oPageData.tournamentId, oPageData.groupId);
        if (aLocalPicks.length === nCount) {
            let bPicksDifferent = false;
            for (let i = 0; i < nCount; ++i) {
                if (aLocalPicks[i].teamId !== PredictionsAPI.GetMyPredictionTeamID(oPageData.tournamentId, aLocalPicks[i].group, aLocalPicks[i].groupIndex)) {
                    bPicksDifferent = true;
                    break;
                }
                ;
            }
            elBtn.enabled = bPicksDifferent;
            elBtn.SetDialogVariable('save-btn-text', bPicksDifferent ?
                $.Localize('#pickem_save_all') :
                $.Localize('#pickem_saved'));
            elBtn.SwitchClass('btn_state', !bPicksDifferent ? 'saved' : '');
            if (bPicksDifferent) {
                _SetPicks(elBtn, oPageData, nCount, aLocalPicks);
            }
        }
        else {
            elBtn.enabled = false;
            elBtn.SwitchClass('btn_state', '');
            elBtn.SetDialogVariableInt('user-picks', aLocalPicks.length);
            elBtn.SetDialogVariableInt('total-picks', nCount);
            elBtn.SetDialogVariable('save-btn-text', $.Localize('#pickem_make_picks', elBtn));
        }
    }
    SavePicksButton.UpdateBtn = UpdateBtn;
    function ShowHideNoActivePassWarning(oPageData, bHide = false) {
        if (!oPageData.panel || oPageData.panel.IsValid() === false) {
            return;
        }
        let elWarning = oPageData.panel.FindChildInLayoutFile('id-predictions-apply-btn').FindChild('id-apply-warning');
        let tournamentCoinItemId = InventoryAPI.GetActiveTournamentCoinItemId(SavePicksButton._m_eventId);
        elWarning.visible = (!tournamentCoinItemId || tournamentCoinItemId === '0') && !bHide;
    }
    SavePicksButton.ShowHideNoActivePassWarning = ShowHideNoActivePassWarning;
    function _SetPicks(elBtn, oPageData, nCount, aLocalPicks) {
        if (elBtn.enabled) {
            var args = [oPageData.tournamentId];
            for (var i = 0; i < nCount; ++i) {
                args.push(aLocalPicks[i].group.toString(), aLocalPicks[i].groupIndex.toString(), PredictionsAPI.GetFakeItemIDToRepresentTeamID(oPageData.tournamentId, aLocalPicks[i].teamId));
            }
            elBtn.SetPanelEvent('onactivate', () => {
                let tournamentCoinItemId = InventoryAPI.GetActiveTournamentCoinItemId(oPageData.eventId);
                let passItemId = InventoryAPI.GetActiveTournamentCoinItemId(SavePicksButton._m_eventId * -1);
                let bHasActiveCoin = tournamentCoinItemId && tournamentCoinItemId !== '0';
                let bIsPrime = (MyPersonaAPI.GetElevatedState() === 'elevated');
                if (!elBtn.BHasClass('activated-by-program')) {
                    if (!bIsPrime && !bHasActiveCoin) {
                        if (!elBtn.BHasClass('activated-by-program')) {
                            UiToolkitAPI.ShowGenericPopupTwoOptions('#CSGO_official_leaderboard_pickem_' + g_ActiveTournamentInfo.location + '_team', '#CSGO_PickEm_Leaderboards_PassOrPrime_Message', '', '#SFUI_ConfirmBtn_GetPassNow', () => { }, '#SFUI_Elevated_Status_Sale_action', () => { UiToolkitAPI.ShowCustomLayoutPopup('prime_status', 'file://{resources}/layout/popups/popup_prime_status.xml'); });
                        }
                        return;
                    }
                    if (!bHasActiveCoin && (passItemId && passItemId !== '0')) {
                        let elPopup = UiToolkitAPI.ShowGenericPopupTwoOptions('#pickem_submit_warning_popup_title', '#pickem_submit_warning_popup_desc', '', '#pickem_submit_warning_popup_action2', () => {
                            InventoryAPI.UseTool(passItemId, '');
                            _SubmitPicks(elBtn, args);
                        }, '#pickem_submit_warning_popup_action', () => { _SubmitPicks(elBtn, args); });
                        elPopup.SetDialogVariable('pass-name', InventoryAPI.GetItemName(InventoryAPI.GetFauxItemIDFromDefAndPaintIndex(g_ActiveTournamentInfo.itemid_pass, 0)));
                        return;
                    }
                    if (!bHasActiveCoin) {
                        let elPopup = UiToolkitAPI.ShowGenericPopupTwoOptions('#pickem_submit_warning_popup_title', '#pickem_submit_warning_popup_desc', '', '#SFUI_ConfirmBtn_GetPassNow', () => {
                            $.DispatchEvent('UIPopupButtonClicked', elPopup, '');
                            $.DispatchEvent('ContextMenuEvent', '');
                            UiToolkitAPI.HideTextTooltip();
                            var contextMenuPanel = UiToolkitAPI.ShowCustomLayoutContextMenuParameters('', '', 'file://{resources}/layout/context_menus/context_menu_store_linked_items.xml', 'itemids=' + InventoryAPI.GetFauxItemIDFromDefAndPaintIndex(g_ActiveTournamentInfo.itemid_pass, 0) +
                                ',' + InventoryAPI.GetFauxItemIDFromDefAndPaintIndex(g_ActiveTournamentInfo.itemid_pack, 0) +
                                '&' + 'linkedWarning=#tournament_items_notice');
                            contextMenuPanel.AddClass("ContextMenu_NoArrow");
                            contextMenuPanel.SetFocus();
                        }, '#pickem_submit_warning_popup_action', () => { _SubmitPicks(elBtn, args); });
                        elPopup.SetDialogVariable('pass-name', InventoryAPI.GetItemName(InventoryAPI.GetFauxItemIDFromDefAndPaintIndex(g_ActiveTournamentInfo.itemid_pass, 0)));
                        return;
                    }
                }
                _SubmitPicks(elBtn, args);
            });
        }
    }
    function _SubmitPicks(elBtn, args) {
        elBtn.enabled = false;
        elBtn.SwitchClass('btn_state', 'waiting-for-update');
        $.DispatchEvent('CSGOPlaySoundEffect', 'UIPanorama.tab_mainmenu_shop', 'MOUSE');
        PredictionsAPI.SetMyPredictionUsingItemID.apply(PredictionsAPI, args);
        ResetTimeoutHandle();
        _m_timeoutApplyHandle = $.Schedule(7, () => {
            _CancelWaitForCallBack(elBtn);
        });
    }
    SavePicksButton._SubmitPicks = _SubmitPicks;
    function ResetTimeoutHandle() {
        if (_m_timeoutApplyHandle) {
            $.CancelScheduled(_m_timeoutApplyHandle);
            _m_timeoutApplyHandle = null;
        }
    }
    SavePicksButton.ResetTimeoutHandle = ResetTimeoutHandle;
    function _CancelWaitForCallBack(elBtn) {
        _m_timeoutApplyHandle = null;
        PopupMajorHub.ClosePopup();
        UiToolkitAPI.ShowGenericPopupOk($.Localize('#SFUI_SteamConnectionErrorTitle'), $.Localize('#CSGO_PickEm_Pick_TimeOut'), '', () => { });
    }
})(SavePicksButton || (SavePicksButton = {}));
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoicG9wdXBfbWFqb3JfaHViLmpzIiwic291cmNlUm9vdCI6IiIsInNvdXJjZXMiOlsiLi4vLi4vLi4vLi4vLi4vY29udGVudC9jc2dvL3Bhbm9yYW1hL3NjcmlwdHMvcG9wdXBzL3BvcHVwX21ham9yX2h1Yi50cyJdLCJuYW1lcyI6W10sIm1hcHBpbmdzIjoiO0FBQUEscUNBQXFDO0FBQ3JDLGlEQUFpRDtBQUNqRCwrQ0FBK0M7QUFDL0MsaURBQWlEO0FBQ2pELDhFQUE4RTtBQUM5RSw0RUFBNEU7QUFDNUUsNERBQTREO0FBQzVELDZDQUE2QztBQUM3Qyw0REFBNEQ7QUFDNUQsa0VBQWtFO0FBQ2xFLG9FQUFvRTtBQUVwRSxJQUFVLGFBQWEsQ0E0MEJ0QjtBQTUwQkQsV0FBVSxhQUFhO0lBRXRCLE1BQU0sS0FBSyxHQUFHLENBQUMsQ0FBQyxlQUFlLEVBQUUsQ0FBQztJQUMvQixNQUFNLGdCQUFnQixHQUFZLEtBQUssQ0FBQyxxQkFBcUIsQ0FBRSxpQkFBaUIsQ0FBRSxDQUFDO0lBQ25GLElBQUksZ0JBQStCLENBQUM7SUFDcEMsSUFBSSxVQUFrQixDQUFDO0lBQ3ZCLElBQUksZUFBdUIsQ0FBQztJQUM1QixJQUFJLDBCQUF5QyxDQUFDO0lBQzlDLElBQUksY0FBOEIsQ0FBQztJQUNuQyxJQUFJLGVBQXlCLENBQUM7SUFDOUIsSUFBSSxpQkFBaUIsR0FBVyxDQUFDLENBQUM7SUEyQmxDLElBQUksV0FBVyxHQUFHLEVBQWdCLENBQUM7SUFDbkMsV0FBVyxDQUFDLGNBQWMsR0FBRyxFQUFFLENBQUM7SUFFaEMsU0FBZ0IsVUFBVTtRQUV0QixXQUFXLENBQUMsY0FBYyxDQUFDLE9BQU8sQ0FBRSxFQUFFLENBQUMsRUFBRTtZQUNyQyxJQUFJLE1BQU0sR0FBRyxnQkFBZ0IsQ0FBQyxTQUFTLENBQUUsRUFBRSxDQUFDLENBQUM7WUFDN0MsSUFBSyxNQUFNLElBQUksTUFBTSxDQUFDLE9BQU8sRUFBRSxFQUMvQjtnQkFDSSxJQUFJLEtBQUssR0FBRyxNQUFNLENBQUMscUJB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