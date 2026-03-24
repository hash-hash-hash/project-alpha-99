"use strict";
/// <reference path="csgo.d.ts" />
/// <reference path="common/iteminfo.ts" />
/// <reference path="hud/hudwinpanel_background_map.ts" />
var controlsLibActiveTab = null;
function ControlsLibNavigateToTab(tab, msg) {
    if (controlsLibActiveTab) {
        controlsLibActiveTab.RemoveClass('Active');
    }
    controlsLibActiveTab = $('#' + tab);
    if (controlsLibActiveTab) {
        controlsLibActiveTab.AddClass('Active');
    }
}
function CloseControlsLib() {
    $.GetContextPanel().DeleteAsync(.3);
    var controlsLibPanel = $.GetContextPanel();
    controlsLibPanel.RemoveClass("Active");
}
function OpenControlsLib() {
    var controlsLibPanel = $.GetContextPanel();
    controlsLibPanel.AddClass("Active");
}
var jsPopupCallbackHandle = null;
var jsPopupLoadingBarCallbackHandle = null;
var popupLoadingBarLevel = 0;
function ClearPopupsText() {
    $('#ControlsLibPopupsText').text = '--';
}
function OnControlsLibPopupEvent(msg) {
    $('#ControlsLibPopupsText').text = msg;
}
function OnPopupCustomLayoutParamsPressed() {
    ClearPopupsText();
    UiToolkitAPI.ShowCustomLayoutPopupParameters('', 'file://{resources}/layout/popups/popup_custom_layout_test.xml', 'popupvalue=123456&callback=' + jsPopupCallbackHandle);
}
function OnPopupCustomLayoutImagePressed() {
    ClearPopupsText();
    UiToolkitAPI.ShowCustomLayoutPopupParameters('', 'file://{resources}/layout/popups/popup_custom_layout_test_image.xml', 'message=Example of popup with an image&image=file://{images}/control_icons/home_icon.vtf&callback=' + jsPopupCallbackHandle);
}
function OnPopupCustomLayoutImageSpinnerPressed() {
    ClearPopupsText();
    UiToolkitAPI.ShowCustomLayoutPopupParameters('', 'file://{resources}/layout/popups/popup_custom_layout_test_image.xml', 'message=Example of popup with an image and a spinner&image=file://{images}/control_icons/home_icon.vtf&spinner=1&callback=' + jsPopupCallbackHandle);
}
function OnPopupCustomLayoutImageLoadingPressed() {
    ClearPopupsText();
    popupLoadingBarLevel = 0;
    UiToolkitAPI.ShowCustomLayoutPopupParameters('', 'file://{resources}/layout/popups/popup_custom_layout_test_image.xml', 'message=Example of popup with an image and a loading bar&image=file://{images}/control_icons/home_icon.vtf&callback=' + jsPopupCallbackHandle + '&loadingBarCallback=' + jsPopupLoadingBarCallbackHandle);
}
function OnPopupCustomLayoutMatchAccept() {
    ClearPopupsText();
    popupLoadingBarLevel = 0;
    var popup = UiToolkitAPI.ShowCustomLayoutPopupParameters('', 'file://{resources}/layout/popups/popup_accept_match.xml', 'map_and_isreconnect=de_dust2,false&ping=155&location=China, Tianjin');
    $.DispatchEvent("ShowAcceptPopup", popup);
}
function OnPopupCustomLayoutPremierPickBan() {
    UiToolkitAPI.ShowCustomLayoutPopupParameters('', 'file://{resources}/layout/popups/popup_premier_pick_ban.xml', "none");
}
function OnPopupCustomLayoutXpGrant() {
    UiToolkitAPI.ShowCustomLayoutPopupParameters('', 'file://{resources}/layout/popups/popup_acknowledge_xpgrant.xml', 'none');
}
function OnPopupCustomLayoutCaseConfirm() {
    UiToolkitAPI.ShowCustomLayoutPopupParameters('', 'file://{resources}/layout/popups/popup_container_open_confirm.xml', 'none');
}
function OnPopupCustomLayoutLoadingScreen() {
    ClearPopupsText();
    UiToolkitAPI.ShowCustomLayoutPopup('teams', 'file://{resources}/layout/teamselectmenu.xml');
}
function OnControlsLibPopupLoadingBarEvent() {
    popupLoadingBarLevel += 0.05;
    if (popupLoadingBarLevel > 1.0) {
        popupLoadingBarLevel = 1.0;
    }
}
var jsContextMenuCallbackHandle = null;
function ClearContextMenuText() {
    $('#ControlsLibContextMenuText').text = '--';
}
function OnControlsLibContextMenuEvent(msg) {
    $('#ControlsLibContextMenuText').text = msg;
}
function OnSimpleContextMenu() {
    ClearContextMenuText();
    var items = [];
    items.push({ label: 'Item 1', jsCallback: function () { OnControlsLibContextMenuEvent('Item1'); } });
    items.push({ label: 'Item 2', jsCallback: function () { OnControlsLibContextMenuEvent('Item2'); } });
    items.push({ label: 'Item 3', jsCallback: function () { OnControlsLibContextMenuEvent('Item3'); } });
    UiToolkitAPI.ShowSimpleContextMenu('', 'ControlLibSimpleContextMenu', items);
}
function OnContextMenuCustomLayoutParamsPressed() {
    ClearContextMenuText();
    UiToolkitAPI.ShowCustomLayoutContextMenuParameters('', '', 'file://{resources}/layout/context_menus/context_menu_custom_layout_test.xml', 'test=123456&callback=' + jsContextMenuCallbackHandle);
}
var g_VideoNumTrailers = 2;
var g_VideoCurrentTrailer = 0;
function VideoPlayNextTrailer() {
    g_VideoCurrentTrailer = (g_VideoCurrentTrailer + 1) % g_VideoNumTrailers;
    var videoPlayer = $('#VideoTrailerPlayer');
    videoPlayer.SetMovie("file://{resources}/videos/trailer_" + g_VideoCurrentTrailer + ".webm");
    videoPlayer.SetTitle("Trailer " + g_VideoCurrentTrailer);
    videoPlayer.Play();
}
function InitScenePanel() {
    var playbackSpeedSlider = $('#PlaybackSpeedSlider');
    playbackSpeedSlider.min = -2;
    playbackSpeedSlider.max = 2;
    playbackSpeedSlider.value = 1;
}
function SceneCameraPlaybackSpeedSliderChanged() {
    var playbackSpeedSlider = $('#PlaybackSpeedSlider');
    var playbackSpeedText = $('#PlaybackSpeedText');
    var vanityPanel = $('#MapForVanity');
    playbackSpeedText.text = playbackSpeedSlider.value.toFixed(3);
    vanityPanel.SetCameraPlaybackSpeed(playbackSpeedSlider.value);
}
function SceneCameraPlaybackSpeedTextChanged() {
    var playbackSpeedText = $('#PlaybackSpeedText');
    var value = parseFloat(playbackSpeedText.text);
    if (!isNaN(value)) {
        var playbackSpeedSlider = $('#PlaybackSpeedSlider');
        playbackSpeedSlider.value = value;
    }
    else {
    }
}
var g_DialogVarCount = 0;
function UpdateParentDialogVariablesFromTextEntry() {
    var varStr = $("#ParentDialogVarTextEntry").text;
    $("#DialogVarParentPanel").SetDialogVariable('testvar', varStr);
}
function UpdateChildDialogVariablesFromTextEntry() {
    var varStr = $("#ChildDialogVarTextEntry").text;
    $("#DialogVarChildPanel").SetDialogVariable('testvar', varStr);
}
function InitDialogVariables() {
    $("#ControlsLibDiagVars").SetDialogVariableInt("count", g_DialogVarCount);
    $("#ControlsLibDiagVars").SetDialogVariable("s1", "Test1");
    $("#ControlsLibDiagVars").SetDialogVariable("s2", "Test2");
    $("#ControlsLibDiagVars").SetDialogVariable("cam_key", "%jump%");
    $("#ControlsLibDiagVars").SetDialogVariable("np_key", "%attack%");
    $("#ControlsLibDiagVars").SetDialogVariable("sp_key", "%radio%");
    $("#DiagVarLabel").text = $.Localize("\tDynamic Label Count: {d:r:count}", $("#ControlsLibDiagVars"));
    $.Schedule(1.0, UpdateDialogVariables);
    $("#ParentDialogVarTextEntry").RaiseChangeEvents(true);
    $("#ChildDialogVarTextEntry").RaiseChangeEvents(true);
    $.RegisterEventHandler('TextEntryChanged', $("#ParentDialogVarTextEntry"), UpdateParentDialogVariablesFromTextEntry);
    $.RegisterEventHandler('TextEntryChanged', $("#ChildDialogVarTextEntry"), UpdateChildDialogVariablesFromTextEntry);
}
function UpdateDialogVariables() {
    g_DialogVarCount++;
    $("#ControlsLibDiagVars").SetDialogVariableInt("count", g_DialogVarCount);
    $.Schedule(1.0, UpdateDialogVariables);
}
function InitCaseTest() {
    $("#CaseTest").SetDialogVariable("casetest", "iİıI");
}
function OnImageFailLoad() {
    $("#ControlsLibPanelImageFallback").SetImage("file://{images}/icons/knife.psd");
}
function InitPanels() {
    var parent = $.FindChildInContext("#ControlsLibPanelsDynParent");
    $.CreatePanel('Label', parent, '', { text: 'Label, with text property, created dynamically from js.' });
    $.CreatePanel('Label', parent, '', { class: 'fontSize-l fontWeight-Bold', style: 'color:#558927;', text: 'Label, with text and class properties, created dynamically from js.' });
    $.CreatePanel('TextButton', parent, '', { class: 'PopupButton', text: "Output to console", onactivate: "$.Msg('Panel tab - Button pressed !!!')" });
    $.CreatePanel('ControlLibTestPanel', $.FindChildInContext('#ControlsLibPanelsJS'), '', { MyCustomProp: 'Created dynamically from javascript', CreatedFromJS: 1 });
    $.RegisterEventHandler('ImageFailedLoad', $("#ControlsLibPanelImageFallback"), OnImageFailLoad);
    $("#ControlsLibPanelImageFallback").SetImage("file://{images}/unknown2.vtf");
    $("#ImageApngtest").SetImage("file://{resources}/videos/test/apngtestnoext");
}
function TransitionBlurPanel() {
    $("#MyBlendBlurFitParent").RemoveClass("TheBlurAnimOut");
    $("#MyBlendBlurFitParent").RemoveClass("TheBlurAnimIn");
    $("#MyBlendBlurFitParent").AddClass("TheBlurAnimIn");
}
function TransitionBlurPanel2() {
    $("#MyBlendBlurFitParent").RemoveClass("TheBlurAnimIn");
    $("#MyBlendBlurFitParent").RemoveClass("TheBlurAnimOut");
    $("#MyBlendBlurFitParent").AddClass("TheBlurAnimOut");
}
function CreateSvgFromJs() {
    $.CreatePanel('Image', $('#svgButton'), '', {
        src: "file://{images}/icons/ui/smile.svg",
        texturewidth: 100,
        textureheight: 100
    });
}
function GetRssFeed() {
    BlogAPI.RequestRSSFeed();
}
function OnRssFeedReceived(feed) {
    var RSSFeedPanel = $("#RSSFeed");
    if (RSSFeedPanel == null) {
        return;
    }
    RSSFeedPanel.RemoveAndDeleteChildren();
    for (const item of feed.items) {
        var itemPanel = $.CreatePanel('Panel', RSSFeedPanel, '', { acceptsinput: true });
        itemPanel.AddClass('RSSFeed__Item');
        $.CreatePanel('Label', itemPanel, '', { text: item.title, html: true, class: 'RSSFeed__ItemTitle' });
        if (item.imageUrl.length !== 0) {
            $.CreatePanel('Image', itemPanel, '', { src: item.imageUrl, class: 'RSSFeed__ItemImage', scaling: 'stretch-to-fit-preserve-aspect' });
        }
        $.CreatePanel('Label', itemPanel, '', { text: item.description, html: true, class: 'RSSFeed__ItemDesc' });
        $.CreatePanel('Label', itemPanel, '', { text: item.date, html: true, class: 'RSSFeed__ItemDate' });
        itemPanel.SetPanelEvent("onactivate", SteamOverlayAPI.OpenURL.bind(SteamOverlayAPI, item.link));
    }
}
function JSReadyReset() {
    var elParent = $('#ControlsLibBugsReadyParent');
    var elBtnAddChild = $('#ControlsLibBugsReadyButtonAddChild');
    var elBtnAddBgImg = $('#ControlsLibBugsReadyButtonAddBgImg');
    elParent.RemoveAndDeleteChildren();
    elParent.SetReadyForDisplay(false);
    elBtnAddChild.enabled = true;
    elBtnAddBgImg.enabled = false;
}
function JSReadyAddChild() {
    var elParent = $('#ControlsLibBugsReadyParent');
    var elBtnAddChild = $('#ControlsLibBugsReadyButtonAddChild');
    var elBtnAddBgImg = $('#ControlsLibBugsReadyButtonAddBgImg');
    $.CreatePanel('Panel', elParent, 'ControlsLibBugsReadyChild', { class: 'ControlLibBugs__ReadyChild' });
    elBtnAddChild.enabled = false;
    elBtnAddBgImg.enabled = true;
}
function JSReadyAddBgImg() {
    var elBtnAddChild = $('#ControlsLibBugsReadyButtonAddChild');
    var elBtnAddBgImg = $('#ControlsLibBugsReadyButtonAddBgImg');
    var elParent = $('#ControlsLibBugsReadyParent');
    var elChild = $('#ControlsLibBugsReadyChild');
    elBtnAddChild.enabled = false;
    elBtnAddBgImg.enabled = false;
    elChild.AddClass('ControlLibBugs__ReadyChild--Ready');
    elParent.SetReadyForDisplay(true);
}
function JSTestTransition() {
    var Delay = 0.2;
    function _reveal(panelId) {
        $(panelId).AddClass('TestTransition');
    }
    $.Schedule(Delay, () => _reveal("#RepaintBugGrandchild"));
    $.Schedule(Delay * 2.0, () => _reveal("#RepaintBugChild"));
}
function JSResetTransition() {
    $('#RepaintBugChild').RemoveClass('TestTransition');
    $('#RepaintBugGrandchild').RemoveClass('TestTransition');
}
function JSControlsPageStartParticles() {
    for (const curPanel of $('#ControlsLibParticles').FindChildrenWithClassTraverse('TestParticlePanel')) {
        curPanel.StartParticles();
    }
}
function JSControlsPageStopPlayEndCapParticles() {
    for (const curPanel of $('#ControlsLibParticles').FindChildrenWithClassTraverse('TestParticlePanel')) {
        curPanel.StopParticlesWithEndcaps();
    }
}
function JSControlsPageSetControlPointParticles(cp, xpos, ypos, zpos) {
    for (const curPanel of $('#ControlsLibParticles').FindChildrenWithClassTraverse('TestParticlePanel')) {
        curPanel.SetControlPoint(cp, 0, 1 + ypos, zpos);
        curPanel.SetControlPoint(cp, xpos, ypos, zpos);
    }
}
function JSPanelStartParticles(name) {
    for (const curPanel of $.GetContextPanel().FindChildrenWithClassTraverse(name)) {
        curPanel.StartParticles();
    }
}
function JSPanelStopPlayEndCapParticles(name) {
    for (const curPanel of $.GetContextPanel().FindChildrenWithClassTraverse(name)) {
        curPanel.StopParticlesWithEndcaps();
    }
}
function JSPanelSetControlPointParticles(name, cp, xpos, ypos, zpos) {
    for (const curPanel of $.GetContextPanel().FindChildrenWithClassTraverse(name)) {
        curPanel.SetControlPoint(cp, 0, 1 + ypos, zpos);
        curPanel.SetControlPoint(cp, xpos, ypos, zpos);
    }
}
function JSPanelSetParticlesName(name, particleName) {
    for (const curPanel of $.GetContextPanel().FindChildrenWithClassTraverse(name)) {
        curPanel.SetParticleNameAndRefresh(particleName);
    }
}
function ShowHideWinPanel(bshow, teamOverride = 2, mode = 'casual') {
    let elPanel = $.GetContextPanel().FindChildInLayoutFile('ZooWinPanel');
    elPanel.RemoveClass('WinPanelRoot--Win--T');
    elPanel.Data().teamOverride = teamOverride;
    elPanel.Data().gameModeOverride = mode;
    elPanel.SetHasClass('winpanel-basic-round-result-visible', bshow);
    elPanel.SetHasClass('WinPanelRoot--Win', bshow);
    elPanel.SetHasClass('winpanel-mvp--show', bshow);
    elPanel.SetHasClass('MVP__MusicKit--show', bshow);
    elPanel.SetHasClass('winpanel-funfacts--show', bshow);
    elPanel.SetDialogVariable('winpanel-funfact', $.Localize('#GameUI_Stat_LastMatch_MaxPlayers'));
    elPanel.SetDialogVariable('winpanel-title', $.Localize('#WinPanel_RoundWon'));
    let elAvatar = elPanel.FindChildInLayoutFile('MVPAvatar');
    elAvatar.PopulateFromSteamID(MyPersonaAPI.GetXuid());
    let musicKitId = LoadoutAPI.GetItemID('noteam', 'musickit');
    let elKitName = elPanel.FindChildInLayoutFile('MVPMusicKitName');
    elKitName.text = InventoryAPI.GetItemName(musicKitId);
    let elKitLabel = elPanel.FindChildInLayoutFile('MVPMusicKitStatTrak');
    elKitLabel.text = '1000';
}
function CtrlLib_RandomColorString() {
    return "rgba("
        + Math.random() * 255 + ","
        + Math.random() * 255 + ","
        + Math.random() * 255 + ","
        + Number(0.3 + Math.random() * 0.6)
        + ")";
}
function CtrlLib_CreateSpiderGraph() {
    const spiderGraph = $('#SpiderGraph');
    spiderGraph.ClearJS('rgba(0,0,0,0)');
    const elGuidelines = $('#SpiderGraphNumGuidelines');
    const numGuidelines = Number(elGuidelines.text);
    const options = {
        bkg_color: "#44444444",
        spoke_length_scale: 1.0,
        guideline_count: numGuidelines,
        deadzone_percent: .2
    };
    spiderGraph.SetGraphOptions(options);
    const elSpokes = $('#SpiderGraphSpokes');
    const spokesCount = Number(elSpokes.text);
    spiderGraph.DrawGraphBackground(spokesCount);
    const elNumPolys = $('#SpiderGraphNumPolys');
    const polyCount = Number(elNumPolys.text);
    for (let p = 0; p < polyCount; p++) {
        let values = Array.from({ length: spokesCount }, () => Math.random());
        const options = {
            line_color: CtrlLib_RandomColorString(),
            fill_color_inner: CtrlLib_RandomColorString(),
            fill_color_outer: CtrlLib_RandomColorString(),
        };
        spiderGraph.DrawGraphPoly(values, options);
    }
    for (let s = 0; s < spokesCount; s++) {
        let vPos = spiderGraph.GraphPositionToUIPosition(s, 1.0);
    }
}
function gen_graph_data(i, max) {
    return Math.random() * max;
}
function CtrlLib_CreateLineGraph() {
    const lineGraph = $('#LineGraph');
    const elNumVals = $('#num_points');
    const numPoints = Math.floor(Number(4 + elNumVals.value * (15)));
    const xvals = [...Array(numPoints).keys()];
    const yvals = xvals.map(x => gen_graph_data(x, numPoints));
    const options = {
        draw_guidelines: true,
        guideline_color: "#88888888",
        guideline_thick: 4,
        guideline_soft: .5,
        line_color: "#aaffffaa",
        line_thickness: 6,
        line_softness: .5,
        draw_points: true,
        point_size: 8.5,
        point_color: "#ff3344ff",
        gradient_color: "#344d7333",
    };
    lineGraph.SetGraphOptions(options);
    lineGraph.SetData(xvals, yvals);
    lineGraph.Show();
    const guidelineYPositions = lineGraph.GetGuidelinePositions();
    const pointPositions = lineGraph.GetDataPointPositions();
}
(function () {
    OpenControlsLib();
    ControlsLibNavigateToTab('ControlLibStyleGuide', 'init');
    const spiderGraph = $('#SpiderGraph');
    if (spiderGraph) {
        $.RegisterEventHandler("CanvasReady", spiderGraph, CtrlLib_CreateSpiderGraph);
        if (spiderGraph.BCanvasReady()) {
            CtrlLib_CreateSpiderGraph();
        }
    }
    var elTime = $("#TimeZoo");
    if (elTime) {
        elTime.SetDialogVariableTime("time", 1605560584);
    }
    jsPopupCallbackHandle = UiToolkitAPI.RegisterJSCallback(OnControlsLibPopupEvent);
    jsContextMenuCallbackHandle = UiToolkitAPI.RegisterJSCallback(OnControlsLibContextMenuEvent);
    jsPopupLoadingBarCallbackHandle = UiToolkitAPI.RegisterJSCallback(OnControlsLibPopupLoadingBarEvent);
    $.RegisterForUnhandledEvent("PanoramaComponent_Blog_RSSFeedReceived", OnRssFeedReceived);
})();
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiY29udHJvbHNsaWJyYXJ5LmpzIiwic291cmNlUm9vdCI6IiIsInNvdXJjZXMiOlsiLi4vLi4vLi4vLi4vY29udGVudC9jc2dvL3Bhbm9yYW1hL3NjcmlwdHMvY29udHJvbHNsaWJyYXJ5LnRzIl0sIm5hbWVzIjpbXSwibWFwcGluZ3MiOiI7QUFBQyxrQ0FBa0M7QUFDbkMsMkNBQTJDO0FBQzNDLDBEQUEwRDtBQU0xRCxJQUFJLG9CQUFvQixHQUFtQixJQUFJLENBQUM7QUFFaEQsU0FBUyx3QkFBd0IsQ0FBRyxHQUFXLEVBQUUsR0FBVztJQUl4RCxJQUFLLG9CQUFvQixFQUN6QjtRQUNJLG9CQUFvQixDQUFDLFdBQVcsQ0FBRSxRQUFRLENBQUUsQ0FBQztLQUNoRDtJQUVELG9CQUFvQixHQUFHLENBQUMsQ0FBRSxHQUFHLEdBQUcsR0FBRyxDQUFFLENBQUM7SUFFdEMsSUFBSyxvQkFBb0IsRUFDekI7UUFDSSxvQkFBb0IsQ0FBQyxRQUFRLENBQUUsUUFBUSxDQUFFLENBQUM7S0FDN0M7QUFFTCxDQUFDO0FBRUQsU0FBUyxnQkFBZ0I7SUFHckIsQ0FBQyxDQUFDLGVBQWUsRUFBRSxDQUFDLFdBQVcsQ0FBRSxFQUFFLENBQUUsQ0FBQztJQUV0QyxJQUFJLGdCQUFnQixHQUFHLENBQUMsQ0FBQyxlQUFlLEVBQUUsQ0FBQztJQUMzQyxnQkFBZ0IsQ0FBQyxXQUFXLENBQUUsUUFBUSxDQUFFLENBQUM7QUFDN0MsQ0FBQztBQUVELFNBQVMsZUFBZTtJQUVwQixJQUFJLGdCQUFnQixHQUFHLENBQUMsQ0FBQyxlQUFlLEVBQUUsQ0FBQztJQUMzQyxnQkFBZ0IsQ0FBQyxRQUFRLENBQUUsUUFBUSxDQUFFLENBQUM7QUFDMUMsQ0FBQztBQUtELElBQUkscUJBQXFCLEdBQWtCLElBQUksQ0FBQztBQUNoRCxJQUFJLCtCQUErQixHQUFrQixJQUFJLENBQUM7QUFDMUQsSUFBSSxvQkFBb0IsR0FBRyxDQUFDLENBQUM7QUFFN0IsU0FBUyxlQUFlO0lBRWxCLENBQUMsQ0FBRSx3QkFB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