"use strict";
/// <reference path="../csgo.d.ts" />
/// <reference path="../common/hold_button.ts" />
/// <reference path="../common/iteminfo.ts" />
/// <reference path="../inspect.ts" />
/// <reference path="popup_inspect_shared.ts" />
/// <reference path="popup_can_apply_pick_slot.ts" />
var InspectAsyncActionBar;
(function (InspectAsyncActionBar) {
    let m_scheduleHandle = null;
    let _m_PanelRegisteredForEvents = undefined;
    function Init() {
        const worktype = InspectShared.GetPopupSetting('work_type');
        const toolId = InspectShared.GetPopupSetting('tool_id');
        const showXrayMachineUi = InspectShared.GetPopupSetting('is_xray_machine');
        const allowRental = InspectShared.GetPopupSetting('allow_rent');
        const elAsyncActionBarPanel = $.GetContextPanel().FindChildInLayoutFile('PopUpInspectAsyncBar');
        if (InspectShared.GetPopupSetting('force_hide_async_bar') ||
            !worktype ||
            (allowRental && !showXrayMachineUi) ||
            (worktype === 'nameable' && !toolId) ||
            _DoesNotMeetDecodalbeRequirements()) {
            elAsyncActionBarPanel.AddClass('hidden');
            return;
        }
        elAsyncActionBarPanel.RemoveClass('hidden');
        _SetUpDescription(elAsyncActionBarPanel);
        _SetUpButtonStates(elAsyncActionBarPanel);
        elAsyncActionBarPanel.FindChildInLayoutFile('InspectWeaponBtn').checked = true;
        _ShowHideInspectViewButtons(elAsyncActionBarPanel);
        _ChangeSceneryBtn(elAsyncActionBarPanel);
        _ShowZoomBtn(elAsyncActionBarPanel);
        elAsyncActionBarPanel.FindChildInLayoutFile('AsyncItemWorkCancelBtn').SetPanelEvent('onactivate', () => {
            if (_DefaultZoomView(worktype, elAsyncActionBarPanel) === false)
                _ClosePopup();
        });
        if (worktype === 'prestigecheck') {
            _OnAccept($.GetContextPanel().Data().oSettings, elAsyncActionBarPanel);
        }
        if (!_m_PanelRegisteredForEvents) {
            _m_PanelRegisteredForEvents = $.RegisterForUnhandledEvent('PanoramaComponent_Inventory_ItemCustomizationNotification', _OnItemCustomization);
            if (worktype !== 'decodeable' && worktype !== 'nameable' && worktype !== 'remove_sticker') {
                $.RegisterForUnhandledEvent('PanoramaComponent_MyPersona_InventoryUpdated', _OnMyPersonaInventoryUpdated);
                $.RegisterForUnhandledEvent('PanoramaComponent_Inventory_PrestigeCoinResponse', _OnInventoryPrestigeCoinResponse);
            }
        }
    }
    InspectAsyncActionBar.Init = Init;
    function _DoesNotMeetDecodalbeRequirements() {
        if (InspectShared.GetPopupSetting('work_type') === 'decodeable') {
            const sRestriction = InventoryAPI.GetDecodeableRestriction(InspectShared.GetPopupSetting('item_id'));
            const showXrayMachineUi = InspectShared.GetPopupSetting('is_xray_machine');
            if (sRestriction === 'restricted' || (sRestriction === 'xray' && !showXrayMachineUi) || InspectShared.GetPopupSetting('inspect_only'))
                return false;
            return (!InspectShared.GetPopupSetting('tool_id') && !InspectShared.GetPopupSetting('is_keyless'));
        }
        return false;
    }
    function _PerformAsyncAction(oSettings, bForceRemoveSticker = false) {
        const worktype = oSettings.work_type;
        const itemId = oSettings.item_id;
        const toolId = oSettings.tool_id;
        const bAllowXray = oSettings.allow_xray_claim;
        const selectedSlot = parseInt($.GetContextPanel().GetAttributeString('selectedItemToApplySlot', ''));
        if (worktype === 'useitem' || worktype === 'usegift') {
            InventoryAPI.UseTool(itemId, '');
        }
        else if (worktype === 'delete') {
            InventoryAPI.DeleteItem(itemId);
        }
        else if (worktype === 'prestigecheck') {
            InventoryAPI.RequestPrestigeCoinCheck();
        }
        else if (worktype === 'prestigeget' || worktype === 'prestigeupgrade') {
            InventoryAPI.RequestPrestigeCoin(InventoryAPI.GetItemDefinitionIndex(itemId));
        }
        else if (worktype === 'nameable') {
            $.DispatchEvent("CSGOPlaySoundEffect", "rename_applyConfirm", "MOUSE");
            InventoryAPI.UseTool(toolId, itemId);
            if ($.GetContextPanel().FindChildInLayoutFile('NameableRemoveConfirm')) {
                $.GetContextPanel().FindChildInLayoutFile('NameableRemoveConfirm').enabled = false;
                $.GetContextPanel().FindChildInLayoutFile('NameableValidBtn').enabled = false;
            }
        }
        else if (worktype === 'remove_patch') {
            $.DispatchEvent('CSGOPlaySoundEffect', 'UI.StickerScratch', 'MOUSE');
            InventoryAPI.WearItemSticker(itemId, selectedSlot, 0);
        }
        else if (worktype === 'remove_keychain') {
            $.DispatchEvent('CSGOPlaySoundEffect', 'UI.StickerScratch', 'MOUSE');
            InventoryAPI.RemoveKeychain(itemId, 0);
        }
        else if (worktype === 'remove_sticker') {
            CapabilityCanSticker.OnScratchSticker(itemId, selectedSlot, bForceRemoveSticker, oSettings.popup_panel);
        }
        else if (worktype === 'can_wrap_sticker' && !oSettings.tool_id) {
            $.DispatchEvent('CSGOPlaySoundEffect', 'sticker_applyConfirm', 'MOUSE');
            InventoryAPI.RemoveKeychain(itemId, 0);
        }
        else if (worktype === 'can_sticker' || worktype === 'can_patch' || worktype === 'can_keychain' || worktype === 'can_wrap_sticker') {
            $.DispatchEvent('CSGOPlaySoundEffect', 'sticker_applyConfirm', 'MOUSE');
            InventoryAPI.SetStickerToolSlot(itemId, selectedSlot);
            InventoryAPI.UseTool(toolId, itemId);
        }
        else if (worktype === 'decodeable') {
            if (ItemInfo.IsSpraySealed(itemId) || ItemInfo.ItemDefinitionNameSubstrMatch(itemId, 'tournament_pass_')) {
                InventoryAPI.UseTool(itemId, '');
            }
            else if (InventoryAPI.GetDecodeableRestriction(itemId) === "xray" && !bAllowXray) {
                InventoryAPI.UseTool(itemId, itemId);
            }
            else if (InventoryAPI.GetItemAttributeValue(itemId, '{uint32}volatile container')) {
                $.DispatchEvent('CSGOPlaySoundEffect', 'UI.Laptop.Unlock', 'MOUSE');
                InventoryAPI.UseTool(toolId, itemId);
            }
            else {
                InventoryAPI.UseTool(toolId, itemId);
            }
            if (InventoryAPI.GetDecodeableRestriction(itemId) !== "xray") {
                $.DispatchEvent('StartDecodeableAnim');
            }
        }
    }
    function _SetUpButtonStates(elPanel) {
        const elOK = elPanel.FindChildInLayoutFile('AsyncItemWorkAcceptConfirm');
        const elNegative = elPanel.FindChildInLayoutFile('AsyncItemWorkAcceptNegative');
        const worktype = InspectShared.GetPopupSetting('work_type');
        const itemId = InspectShared.GetPopupSetting('item_id');
        let sOkButtonText = '#popup_' + worktype + '_button';
        if (InspectShared.GetPopupSetting('is_workshop_preview')) {
            elOK.AddClass('hidden');
            if (elNegative)
                elNegative.AddClass('hidden');
        }
        const oSettings = $.GetContextPanel().Data().oSettings;
        function _SetPanelEventOnAccept() {
            elOK.SetPanelEvent('onactivate', () => _OnAccept(oSettings, elPanel));
        }
        if (worktype === '') {
            return;
        }
        if (worktype === 'can_wrap_sticker') {
            elOK.visible = false;
            elNegative.visible = false;
            const toolId = InspectShared.GetPopupSetting('tool_id');
            ;
            const btnId = toolId ? 'AsyncItemWorkAcceptConfirmHold' : 'AsyncItemWorkAcceptNegativeHold';
            const btnHoldAction = elPanel.FindChildInLayoutFile(btnId);
            const locString = !toolId ? '#popup_' + worktype + '_button_negative' : '#popup_' + worktype + '_button';
            btnHoldAction.RemoveClass('AsyncItemWorkAcceptNegativeHidden');
            const btnSettings = {
                btn: btnHoldAction,
                tooltip: !toolId ? '#popup_can_wrap_sticker_button_negative_tooltip' : '#popup_can_wrap_sticker_button_tooltip',
                locString: locString,
                loopingSound: 'UI.Laptop.ButtonFillLoop',
                timerCompleteAction: () => {
                    _OnAccept(oSettings, elPanel);
                    btnHoldAction.enabled = false;
                }
            };
            HoldButton.SetupButton(btnSettings);
            return;
        }
        if (worktype === 'remove_keychain') {
            elOK.visible = false;
            elNegative.visible = false;
            const btnHoldAction = elPanel.FindChildInLayoutFile('AsyncItemWorkAcceptNegativeHold');
            btnHoldAction.RemoveClass('AsyncItemWorkAcceptNegativeHidden');
            const btnSettings = {
                btn: btnHoldAction,
                tooltip: '#SFUI_Keychain_Remove_Tooltip',
                locString: '#popup_' + worktype + '_button',
                loopingSound: 'UI.Laptop.ButtonFillLoop',
                timerCompleteAction: () => {
                    _OnAccept(oSettings, elPanel);
                    btnHoldAction.enabled = false;
                }
            };
            HoldButton.SetupButton(btnSettings);
            return;
        }
        if (worktype === 'remove_patch') {
            elOK.visible = false;
            elNegative.visible = false;
            const btnHoldAction = elPanel.FindChildInLayoutFile('AsyncItemWorkAcceptNegativeHold');
            btnHoldAction.RemoveClass('AsyncItemWorkAcceptNegativeHidden');
            const btnSettings = {
                btn: btnHoldAction,
                tooltip: '#SFUI_Patch_Remove_Desc_Tooltip',
                locString: '#popup_' + worktype + '_button',
                loopingSound: 'UI.Laptop.ButtonFillLoop',
                timerCompleteAction: () => {
                    _OnAccept(oSettings, elPanel);
                    btnHoldAction.enabled = false;
                }
            };
            HoldButton.SetupButton(btnSettings);
            return;
        }
        if (worktype === 'remove_sticker') {
            elNegative.visible = false;
            const btnHoldAction = elPanel.FindChildInLayoutFile('AsyncItemWorkAcceptNegativeHold');
            btnHoldAction.RemoveClass('AsyncItemWorkAcceptNegativeHidden');
            const btnSettings = {
                btn: btnHoldAction,
                tooltip: '#SFUI_Sticker_RemoveImmediate_Tooltip',
                locString: '#popup_' + worktype + '_button_negative',
                loopingSound: 'UI.Laptop.ButtonFillLoop',
                timerCompleteAction: () => {
                    _OnAccept(oSettings, elPanel, true);
                    btnHoldAction.enabled = false;
                }
            };
            HoldButton.SetupButton(btnSettings);
        }
        if (worktype === 'delete') {
            elNegative.visible = false;
            elOK.visible = false;
            const btnHoldAction = elPanel.FindChildInLayoutFile('AsyncItemWorkAcceptNegativeHold');
            btnHoldAction.RemoveClass('AsyncItemWorkAcceptNegativeHidden');
            const btnSettings = {
                btn: btnHoldAction,
                tooltip: '#popup_delete_tooltip',
                locString: '#popup_' + worktype + '_button',
                loopingSound: 'UI.Laptop.ButtonFillLoop',
                timerCompleteAction: () => {
                    _OnAccept(oSettings, elPanel, true);
                    btnHoldAction.enabled = false;
                }
            };
            HoldButton.SetupButton(btnSettings);
            return;
        }
        const toolId = InspectShared.GetPopupSetting('tool_id');
        const itemDefName = InventoryAPI.GetItemDefinitionName(itemId);
        const btnStyle = InspectShared.GetPopupSetting('override_async_btn_style') === false ?
            'Positive' :
            InspectShared.GetPopupSetting('override_async_btn_style');
        if (worktype === 'decodeable') {
            const sRestriction = InventoryAPI.GetDecodeableRestriction(itemId);
            const elDescLabel = elPanel.FindChildInLayoutFile('AsyncItemWorkDesc');
            const elDescImage = elPanel.FindChildInLayoutFile('AsyncItemWorkDescImage');
            const inspectOnly = InspectShared.GetPopupSetting('inspect_only');
            if (inspectOnly || sRestriction === 'restricted') {
                elOK.visible = false;
                elDescLabel.visible = false;
                elDescImage.visible = false;
                return;
            }
            if (InspectShared.GetPopupSetting('is_xray_machine')) {
                const enabled = InspectShared.GetPopupSetting('allow_xray_claim') ? true : false;
                EnableDisableOkBtn(elPanel, enabled);
                elOK.AddClass(btnStyle);
                elOK.text = '#popup_xray_claim_item';
                _SetPanelEventOnAccept();
                return;
            }
            if (sRestriction === 'xray' && !inspectOnly) {
                elOK.visible = true;
                elOK.text = '#popup_xray_button_goto';
                elOK.AddClass(btnStyle);
                elOK.SetPanelEvent('onactivate', () => {
                    $.DispatchEvent("ShowXrayCasePopup", !toolId ? '' : toolId, itemId, true);
                    _ClosePopup();
                });
                elDescLabel.visible = true;
                elDescLabel.text = '#popup_decodeable_async_xray_desc';
                elDescImage.visible = false;
                return;
            }
            const terminalValue = InventoryAPI.GetItemAttributeValue(itemId, '{uint32}volatile container');
            const isTerminal = (terminalValue == '' || terminalValue == undefined || terminalValue == 0) ? false : true;
            if (itemDefName && itemDefName.indexOf("spray") != -1)
                sOkButtonText = sOkButtonText + "_graffiti";
            else if (itemDefName && itemDefName.indexOf("tournament_pass_") != -1)
                sOkButtonText = sOkButtonText + "_fantoken";
            else if (terminalValue)
                sOkButtonText = sOkButtonText + "_terminal";
            const elDropdown = elPanel.FindChildInLayoutFile('AsyncOfferLimitDropdown');
            elDropdown.SetHasClass('hidden', !isTerminal);
            if (isTerminal)
                _SetUpOfferLimitDropdown(elDropdown);
        }
        if (worktype === 'can_sticker') {
            const listStickers = ItemInfo.GetitemStickerList(itemId);
            elOK.SetDialogVariableInt('sticker_count', listStickers.length + 1);
            elOK.SetDialogVariableInt('max_stickers', 5);
        }
        if (worktype === 'nameable' && itemDefName === 'casket') {
            sOkButtonText = '#popup_newcasket_button';
        }
        if (worktype === 'useitem') {
            if (itemDefName && itemDefName.startsWith('Remove Keychain Tool')) {
                elOK.SetDialogVariableInt('item_count', Number(InventoryAPI.GetItemAttributeValue(itemId, '{uint32}items count')));
                sOkButtonText = '#popup_useitem_button_getkeychaincharges:f';
            }
            if (itemDefName && itemDefName.startsWith('XpShopTicket')) {
                const bHasPrime = FriendsListAPI.GetFriendPrimeEligible(MyPersonaAPI.GetXuid());
                sOkButtonText = bHasPrime ? '#xpshop_pass_activate_open_armory' : '#SFUI_Elevated_Status_upgrade_status';
            }
        }
        elOK.text = sOkButtonText;
        elOK.AddClass(btnStyle);
        _SetPanelEventOnAccept();
    }
    function _SetUpOfferLimitDropdown(elDropdown) {
        const oLimits = JSON.parse(InventoryAPI.GetVolatileLimits());
        for (let i = 0; i < oLimits.choices.length; i++) {
            if (!elDropdown.HasOption('id-dropdown-limit-' + oLimits.choices[i].limit)) {
                let elOption = $.CreatePanel('Label', elDropdown, 'id-dropdown-limit-' + oLimits.choices[i].limit, {
                    class: 'DropDownMenu'
                });
                elOption.SetDialogVariable('limit', $.Localize(oLimits.choices[i].label));
                elOption.text = $.Localize('#offer_limit_setting', elOption);
                elOption.SetAttributeUInt32('limit', oLimits.choices[i].limit);
                elDropdown.AddOption(elOption);
            }
        }
        elDropdown.SetPanelEvent('oninputsubmit', () => _OnOfferLimitDropdownSubmit(elDropdown));
        elDropdown.SetSelected('id-dropdown-limit-' + oLimits.limit);
    }
    function _OnOfferLimitDropdownSubmit(elDropdown) {
        const elSelected = elDropdown.GetSelected();
        const nLimit = elSelected.GetAttributeUInt32('limit', 0);
        InventoryAPI.SetVolatileLimits(nLimit);
    }
    function _SetUpDescription(elPanel) {
        const elDescLabel = elPanel.FindChildInLayoutFile('AsyncItemWorkDesc');
        const elDescImage = elPanel.FindChildInLayoutFile('AsyncItemWorkDescImage');
        const worktype = InspectShared.GetPopupSetting('work_type');
        const toolId = InspectShared.GetPopupSetting('tool_id');
        const showAsyncActionDesc = InspectShared.GetPopupSetting('override_async_bar_desc');
        const showXrayMachineUi = InspectShared.GetPopupSetting('is_xray_machine');
        elDescLabel.SetHasClass('popup-capability-faded', showXrayMachineUi && !InspectShared.GetPopupSetting('allow_xray_claim'));
        elDescImage.SetHasClass('popup-capability-faded', showXrayMachineUi && !InspectShared.GetPopupSetting('allow_xray_claim'));
        if (showAsyncActionDesc) {
            elDescImage.itemid = toolId;
            const itemName = InventoryAPI.GetItemName(toolId);
            if (itemName) {
                elDescLabel.SetDialogVariable('itemname', itemName);
                elDescLabel.text = $.Localize('#popup_' + worktype + '_async_desc', elDescLabel);
            }
        }
        elDescLabel.visible = showAsyncActionDesc;
    }
    function EnableDisableOkBtn(elPanel, bEnable) {
        const elOK = elPanel.FindChildInLayoutFile('AsyncItemWorkAcceptConfirm');
        if (elOK.visible) {
            if (elOK.enabled !== bEnable)
                elOK.TriggerClass('popup-capability-update-anim');
            elOK.enabled = bEnable;
        }
        let elNegative = elPanel.FindChildInLayoutFile('AsyncItemWorkAcceptNegative');
        if (elNegative && elNegative.visible) {
            if (elNegative.enabled !== bEnable)
                elNegative.TriggerClass('popup-capability-update-anim');
            elNegative.enabled = bEnable;
        }
        elNegative = elPanel.FindChildInLayoutFile('AsyncItemWorkAcceptNegativeHold');
        if (elNegative && elNegative.visible) {
            if (elNegative.enabled !== bEnable)
                elNegative.TriggerClass('popup-capability-update-anim');
            elNegative.enabled = bEnable;
        }
    }
    InspectAsyncActionBar.EnableDisableOkBtn = EnableDisableOkBtn;
    function ShowHideOkBtn(elPanel, bShow) {
        const elOK = elPanel.FindChildInLayoutFile('AsyncItemWorkAcceptConfirm');
        elOK.SetHasClass('move-down', !bShow);
        let elNegative = elPanel.FindChildInLayoutFile('AsyncItemWorkAcceptNegative');
        if (elNegative)
            elNegative.SetHasClass('move-down', !bShow);
        elNegative = elPanel.FindChildInLayoutFile('AsyncItemWorkAcceptNegativeHold');
        if (elNegative)
            elNegative.SetHasClass('move-down', !bShow);
    }
    InspectAsyncActionBar.ShowHideOkBtn = ShowHideOkBtn;
    function _OnAccept(oSettings, elAsyncActionBarPanel, bForceRemoveSticker = false) {
        ResetTimeouthandle();
        const worktype = oSettings.work_type;
        const itemId = oSettings.item_id;
        if (worktype === 'useitem') {
            if (ItemInfo.ItemDefinitionNameSubstrMatch(itemId, 'XpShopTicket')) {
                const bHasPrime = FriendsListAPI.GetFriendPrimeEligible(MyPersonaAPI.GetXuid());
                if (!bHasPrime) {
                    UiToolkitAPI.ShowCustomLayoutPopup('prime_status', 'file://{resources}/layout/popups/popup_prime_status.xml');
                    return;
                }
                const oXpShopTrackProgress = InventoryAPI.GetCacheTypeElementJSOByIndex('XpShop', 0);
                const bTooManyTracks = (oXpShopTrackProgress && (oXpShopTrackProgress.xp_tracks.length >= StoreAPI.GetXpShopMaxTracks()));
                if (bTooManyTracks) {
                    UiToolkitAPI.ShowGenericPopupOk('#CSGO_Purchasable_XpShop_Ticket', '#CSGO_Purchasable_XpShop_Ticket_TooManyTracks', '', () => { });
                    return;
                }
                ResetTimeouthandle();
                _ClosePopup();
                $.DispatchEvent('MainMenuGoToStore', 'id-store-nav-xpshop');
                return;
            }
        }
        if (worktype === 'useitem' || worktype === 'decodeable') {
            const strToolType = InventoryAPI.GetToolType(itemId);
            if (strToolType === 'fantoken') {
                const nTournamentEventID = InventoryAPI.GetItemAttributeValue(itemId, '{uint32}tournament event id');
                if (nTournamentEventID && (nTournamentEventID > 0)) {
                    const coinItemId = InventoryAPI.GetActiveTournamentCoinItemId(nTournamentEventID);
                    if (coinItemId && (coinItemId !== '0')) {
                        $.DispatchEvent('CSGOPlaySoundEffect', 'sticker_applyConfirm', 'MOUSE');
                        UiToolkitAPI.ShowGenericPopupOk(InventoryAPI.GetItemName(coinItemId), '#Store_DuplicateItemInBackpack', '', () => {
                            ResetTimeouthandle();
                            _ClosePopup();
                            $.DispatchEvent("ShowCustomLayoutPopupParametersAsEvent", '', 'file://{resources}/layout/popups/popup_inventory_inspect.xml', 'item_id=' + coinItemId +
                                ',inspect_only=true,force_inspect_view_type=primary');
                        });
                        return;
                    }
                }
            }
        }
        _PerformAsyncAction(oSettings, bForceRemoveSticker);
        let elNegative = elAsyncActionBarPanel.FindChildInLayoutFile('AsyncItemWorkAcceptNegative');
        if (elNegative)
            elNegative.AddClass('hidden');
        elNegative = elAsyncActionBarPanel.FindChildInLayoutFile('AsyncItemWorkAcceptNegativeHold');
        if (elNegative)
            elNegative.AddClass('hidden');
        elAsyncActionBarPanel.FindChildInLayoutFile('NameableSpinner').RemoveClass('hidden');
        elAsyncActionBarPanel.FindChildInLayoutFile('AsyncItemWorkAcceptConfirm').AddClass('hidden');
    }
    function _ShowHideInspectViewButtons(elAsyncActionBarPanel) {
        const worktype = InspectShared.GetPopupSetting('work_type');
        if (worktype === 'can_sticker' || worktype === 'can_keychain') {
            const elApplyPickSlot = $.GetContextPanel().FindChildInLayoutFile('PopUpCanApplyPickSlot');
            elAsyncActionBarPanel.FindChildInLayoutFile('InspectWeaponBtn').SetPanelEvent('onactivate', () => {
                InspectModelImage.EndWeaponLookat();
                CanApplyPickSlot.ShowHideInfoPanel(false, elApplyPickSlot);
                CanApplyPickSlot.IsContinueEnabled(elApplyPickSlot);
                ShowHideOkBtn(elAsyncActionBarPanel, true);
                EnableDisableOkBtn(elAsyncActionBarPanel, !CanApplyPickSlot.IsContinueEnabled(elApplyPickSlot));
                elAsyncActionBarPanel.FindChildInLayoutFile('AsyncItemWorkCancelBtn').text = "#GameUI_Close";
                if (elAsyncActionBarPanel.FindChildInLayoutFile('InspectItemModelZoom').visible) {
                    elAsyncActionBarPanel.FindChildInLayoutFile('InspectItemModelZoom').enabled = true;
                }
            });
            elAsyncActionBarPanel.FindChildInLayoutFile('LookatWeaponBtn').SetPanelEvent('onactivate', () => {
                InspectModelImage.StartWeaponLookat();
                CanApplyPickSlot.ShowHideInfoPanel(true, elApplyPickSlot);
                ShowHideOkBtn(elAsyncActionBarPanel, false);
                EnableDisableOkBtn(elAsyncActionBarPanel, false);
                elAsyncActionBarPanel.FindChildInLayoutFile('AsyncItemWorkCancelBtn').text = "#SFUI_Back";
                elAsyncActionBarPanel.FindChildInLayoutFile('InspectItemModelZoom').enabled = false;
            });
            elAsyncActionBarPanel.FindChildInLayoutFile('InspectWeaponBtn').GetParent().SetHasClass('hidden', false);
        }
        else {
            elAsyncActionBarPanel.FindChildInLayoutFile('InspectWeaponBtn').GetParent().SetHasClass('hidden', true);
        }
        elAsyncActionBarPanel.FindChildInLayoutFile('ChangeScenery').SetHasClass('hidden', worktype === 'decodeable' || worktype === 'remove_patch'
            || worktype === 'can_wrap_sticker'
            || worktype === 'remove_sticker' || worktype === 'remove_keychain');
    }
    function _ChangeSceneryBtn(elAsyncActionBarPanel) {
        elAsyncActionBarPanel.FindChildInLayoutFile('ChangeScenery').SetPanelEvent('onactivate', UpdateScenery);
    }
    function UpdateScenery() {
        UiToolkitAPI.ShowCustomLayoutContextMenuParametersDismissEvent('id-inspect-contextmenu-maps', '', 'file://{resources}/layout/context_menus/context_menu_mainmenu_vanity.xml', 'type=maps' +
            '&' + 'inspect-map=true', () => { $.DispatchEvent('ContextMenuEvent', ''); });
    }
    InspectAsyncActionBar.UpdateScenery = UpdateScenery;
    function EnableDisableChangeSceneryBtn(bEnable, elAsyncActionBarPanel) {
        elAsyncActionBarPanel.FindChildInLayoutFile('ChangeScenery').enabled = bEnable;
    }
    InspectAsyncActionBar.EnableDisableChangeSceneryBtn = EnableDisableChangeSceneryBtn;
    function _ShowZoomBtn(elAsyncActionBarPanel) {
        if (InspectModelImage.PanZoomEnabled() || InspectShared.GetPopupSetting('work_type') === 'nameable')
            return;
        const defName = InventoryAPI.GetItemDefinitionName(InspectShared.GetPopupSetting('item_id'));
        const result = InspectModelImage.m_CameraSettingsPerWeapon.find(({ type }) => type === defName);
        if (!result || !result.hasOwnProperty('zoom_camera'))
            return;
        const elZoomBtn = elAsyncActionBarPanel.FindChildInLayoutFile('InspectItemModelZoom');
        elZoomBtn.SetPanelEvent('onactivate', () => ZoomCamera(false, elAsyncActionBarPanel));
        elZoomBtn.SetHasClass('hidden', false);
    }
    function ZoomCamera(bForceZoomOut = false, elAsyncActionBarPanel) {
        const elZoomButton = elAsyncActionBarPanel.FindChildInLayoutFile('InspectItemModelZoom');
        if (bForceZoomOut) {
            InspectModelImage.ZoomCamera(false);
            elZoomButton.checked = false;
            return;
        }
        if (elZoomButton.checked) {
            InspectModelImage.ZoomCamera(true);
        }
        else {
            InspectModelImage.ZoomCamera(false);
        }
    }
    InspectAsyncActionBar.ZoomCamera = ZoomCamera;
    function OnCloseRemove(elAsyncActionBarPanel) {
        if (elAsyncActionBarPanel.IsValid()) {
            elAsyncActionBarPanel.FindChildInLayoutFile('NameableSpinner').AddClass('hidden');
            elAsyncActionBarPanel.FindChildInLayoutFile('AsyncItemWorkAcceptConfirm').RemoveClass('hidden');
            let elNegative = elAsyncActionBarPanel.FindChildInLayoutFile('AsyncItemWorkAcceptNegative');
            if (elNegative)
                elNegative.RemoveClass('hidden');
            elNegative = elAsyncActionBarPanel.FindChildInLayoutFile('AsyncItemWorkAcceptNegativeHold');
            if (elNegative)
                elNegative.RemoveClass('hidden');
        }
    }
    InspectAsyncActionBar.OnCloseRemove = OnCloseRemove;
    function _ClosePopup() {
        ResetTimeouthandle();
        HoldButton.StopLoopingSound('UI.Laptop.ButtonFillLoop');
        $.DispatchEvent('HideSelectItemForCapabilityPopup');
        $.DispatchEvent('UIPopupButtonClicked', '');
        $.DispatchEvent('CapabilityPopupIsOpen', false);
    }
    function SetCallbackTimeout() {
        const elPanel = $.GetContextPanel();
        m_scheduleHandle = $.Schedule(5, () => _CancelWaitforCallBack(elPanel));
    }
    InspectAsyncActionBar.SetCallbackTimeout = SetCallbackTimeout;
    function _CancelWaitforCallBack(elPanel) {
        m_scheduleHandle = null;
        const elSpinner = elPanel.FindChildInLayoutFile('NameableSpinner');
        elSpinner.AddClass('hidden');
        _ClosePopup();
        UiToolkitAPI.ShowGenericPopupOk($.Localize('#SFUI_SteamConnectionErrorTitle'), $.Localize('#SFUI_InvError_Item_Not_Given'), '', () => { });
    }
    function OnEventToClose() {
        const worktype = InspectShared.GetPopupSetting('work_type');
        const elAsyncActionBarPanel = $.GetContextPanel().FindChildInLayoutFile('PopUpInspectAsyncBar');
        if (_DefaultZoomView(worktype, elAsyncActionBarPanel) === false)
            _ClosePopup();
    }
    InspectAsyncActionBar.OnEventToClose = OnEventToClose;
    function _DefaultZoomView(worktype, elAsyncActionBarPanel) {
        if (elAsyncActionBarPanel && (worktype === 'can_sticker' || worktype === 'can_keychain')) {
            const elLookatBtn = elAsyncActionBarPanel.FindChildInLayoutFile('LookatWeaponBtn');
            if (elLookatBtn && elLookatBtn.IsValid()
                && elLookatBtn.checked
                && m_scheduleHandle === null) {
                $.DispatchEvent("Activated", elAsyncActionBarPanel.FindChildInLayoutFile('InspectWeaponBtn'), "mouse");
                return true;
            }
        }
        return false;
    }
    function ResetTimeouthandle() {
        if (m_scheduleHandle) {
            $.CancelScheduled(m_scheduleHandle);
            m_scheduleHandle = null;
        }
    }
    InspectAsyncActionBar.ResetTimeouthandle = ResetTimeouthandle;
    function _OnItemCustomization(numericType, type, itemid) {
        const worktype = InspectShared.GetPopupSetting('work_type');
        if (_IgnoreClose()) {
            ResetTimeouthandle();
            return;
        }
        OnEventToClose();
        if (type === 'xp_shop_use_ticket' || type === 'xp_shop_ack_tracks') {
        }
        else if (type === 'keychain_tool_charges' && worktype === 'useitem') {
            const defidxContract = InventoryAPI.GetItemDefinitionIndexFromDefinitionName("Remove Keychain Tool");
            const fauxItemID = InventoryAPI.GetFauxItemIDFromDefAndPaintIndex(defidxContract, 0);
            $.DispatchEvent("ShowCustomLayoutPopupParametersAsEvent", '', 'file://{resources}/layout/popups/popup_inventory_inspect.xml', 'item_id=' + fauxItemID +
                ',' + 'inspect_only=true');
        }
        else {
            $.DispatchEvent('ShowAcknowledgePopup', type, itemid);
        }
    }
    function _IgnoreClose() {
        return InspectShared.GetPopupSetting('work_type') === 'decodeable';
    }
    function _OnMyPersonaInventoryUpdated() {
        if (InspectShared.GetPopupSetting('is_season_pass') && InventoryAPI.IsValidItemID(InspectShared.GetPopupSetting('item_id'))) {
            return;
        }
        const worktype = InspectShared.GetPopupSetting('work_type');
        if (worktype === "remove_sticker" ||
            worktype === "remove_patch" ||
            worktype === "remove_keychain" ||
            worktype === "can_sticker" ||
            worktype === "can_wrap_sticker" ||
            worktype === "can_patch" ||
            worktype === "can_keychain" ||
            worktype === "useitem" ||
            worktype === "nameable") {
            return;
        }
        OnEventToClose();
    }
    function _OnInventoryPrestigeCoinResponse(defidx, upgradeid, hours, prestigetime) {
        OnEventToClose();
        if (InspectShared.GetPopupSetting('work_type') === 'prestigecheck') {
            const elPanel = UiToolkitAPI.ShowCustomLayoutPopup('', 'file://{resources}/layout/popups/popup_inventory_inspect.xml');
            let oSettings = {
                item_id: InventoryAPI.GetFauxItemIDFromDefAndPaintIndex(defidx, 0),
                show_work_type_warning: false,
                work_type: (upgradeid === '0') ? 'prestigeget' : 'prestigeupgrade'
            };
            elPanel.Data().oSettings = oSettings;
        }
        else if (upgradeid !== '0') {
            InventoryAPI.AcknowledgeNewItembyItemID(upgradeid);
            InventoryAPI.SetItemSessionPropertyValue(upgradeid, 'recent', '1');
            $.DispatchEvent('InventoryItemPreview', upgradeid, '');
        }
    }
})(InspectAsyncActionBar || (InspectAsyncActionBar = {}));
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoicG9wdXBfaW5zcGVjdF9hc3luYy1iYXIuanMiLCJzb3VyY2VSb290IjoiIiwic291cmNlcyI6WyIuLi8uLi8uLi8uLi8uLi9jb250ZW50L2NzZ28vcGFub3JhbWEvc2NyaXB0cy9wb3B1cHMvcG9wdXBfaW5zcGVjdF9hc3luYy1iYXIudHMiXSwibmFtZXMiOltdLCJtYXBwaW5ncyI6IjtBQUFBLHFDQUFxQztBQUNyQyxpREFBaUQ7QUFDakQsOENBQThDO0FBQzlDLHNDQUFzQztBQUN0QyxnREFBZ0Q7QUFDaEQscURBQXFEO0FBRXJELElBQVUscUJBQXFCLENBazRCOUI7QUFsNEJELFdBQVUscUJBQXFCO0lBRTlCLElBQUksZ0JBQWdCLEdBQWtCLElBQUksQ0FBQztJQUMzQyxJQUFJLDJCQUEyQixHQUF1QixTQUFTLENBQUM7SUFFaEUsU0FBZ0IsSUFBSTtRQUVuQixNQUFNLFFBQVEsR0FBRyxhQUFhLENBQUMsZUFBZSxDQUFFLFdBQVcsQ0FBRSxDQUFDO1FBQzlELE1BQU0sTUFBTSxHQUFHLGFBQWEsQ0FBQyxlQUFlLENBQUUsU0FBUyxDQUFFLENBQUM7UUFDMUQsTUFBTSxpQkFBaUIsR0FBRyxhQUFhLENBQUMsZUFBZSxDQUFFLGlCQUFpQixDQUFFLENBQUM7UUFDN0UsTUFBTSxXQUFXLEdBQUcsYUFBYSxDQUFDLGVBQWUsQ0FBRSxZQUFZLENBQUUsQ0FBQztRQUNsRSxNQUFNLHFCQUFxQixHQUFHLENBQUMsQ0FBQyxlQUFlLEVBQUUsQ0FBQyxxQkFBcUIsQ0FBRSxzQkFBc0IsQ0FBRSxDQUFDO1FBSWxHLElBQUssYUFBYSxDQUFDLGVBQWUsQ0FBRSxzQkFBc0IsQ0FBRTtZQUMzRCxDQUFDLFFBQVE7WUFDVCxDQUFFLFdBQVcsSUFBSSxDQUFDLGlCQUFpQixDQUFFO1lBQ3JDLENBQUUsUUFBUSxLQUFLLFVBQVUsSUFBSSxDQUFDLE1BQU0sQ0FBRTtZQUN0QyxpQ0FBaUMsRUFBRSxFQUNwQztZQUNDLHFCQUFxQixDQUFDLFFBQVEsQ0FBRSxRQUFRLENBQUUsQ0FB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