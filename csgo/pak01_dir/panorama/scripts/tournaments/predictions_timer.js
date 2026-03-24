"use strict";
/// <reference path="../csgo.d.ts" />
/// <reference path="../common/formattext.ts" />
/// <reference path="../popups/popup_major_hub.ts" />
var PredictionsTimer;
(function (PredictionsTimer) {
    function UpdateTimer() {
        let oPageData = PopupMajorHub.GetActivePageData();
        let secRemaining = PredictionsAPI.GetGroupRemainingPredictionSeconds(oPageData.tournamentId, oPageData.groupId);
        let isActive = PredictionsAPI.GetSectionIsActive(oPageData.tournamentId, oPageData.sectionId);
        let elIcon = oPageData.panel.FindChildTraverse('id-predictions-timer-icon');
        let elParent = oPageData.panel.FindChildTraverse('id-predictions-timer');
        if (oPageData.panel.Data().handlerLockPicksTimerSch) {
            oPageData.panel.Data().handlerLockPicksTimerSch = null;
        }
        elParent.SwitchClass('state', '');
        let canPick = PredictionsAPI.GetGroupCanPick(oPageData.tournamentId, oPageData.groupId);
        if (!canPick) {
            elIcon.SetImage('file://{images}/icons/ui/locked.svg');
            oPageData.panel.SetDialogVariable('lock_state', $.Localize('#pickem_timer_locked'));
        }
        else if (!isActive && canPick) {
            elParent.SwitchClass('state', 'not-active');
            elIcon.SetImage('file://{images}/icons/ui/locked.svg');
            oPageData.panel.SetDialogVariable('lock_state', $.Localize('#pickem_timer_inactive'));
        }
        else if (canPick && secRemaining > 0) {
            elIcon.SetImage('file://{images}/icons/ui/clock.svg');
            oPageData.panel.SetDialogVariable('time', FormatText.SecondsToSignificantTimeString(secRemaining));
            oPageData.panel.SetDialogVariable('lock_state', $.Localize('#pickem_timer', oPageData.panel));
            if (!oPageData.panel.Data().handlerLockPicksTimerSch) {
                oPageData.panel.Data().handlerLockPicksTimerSch = $.Schedule(1, () => { UpdateTimer(); });
            }
        }
        else {
            elIcon.SetImage('file://{images}/icons/ui/clock.svg');
            oPageData.panel.SetDialogVariable('time', FormatText.SecondsToSignificantTimeString(60));
            oPageData.panel.SetDialogVariable('lock_state', $.Localize('#pickem_timer', oPageData.panel));
        }
    }
    PredictionsTimer.UpdateTimer = UpdateTimer;
})(PredictionsTimer || (PredictionsTimer = {}));
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoicHJlZGljdGlvbnNfdGltZXIuanMiLCJzb3VyY2VSb290IjoiIiwic291cmNlcyI6WyIuLi8uLi8uLi8uLi8uLi9jb250ZW50L2NzZ28vcGFub3JhbWEvc2NyaXB0cy90b3VybmFtZW50cy9wcmVkaWN0aW9uc190aW1lci50cyJdLCJuYW1lcyI6W10sIm1hcHBpbmdzIjoiO0FBQ0EscUNBQXFDO0FBQ3JDLGdEQUFnRDtBQUNoRCxxREFBcUQ7QUFFckQsSUFBVSxnQkFBZ0IsQ0FtRHpCO0FBbkRELFdBQVUsZ0JBQWdCO0lBRXRCLFNBQWdCLFdBQVc7UUFFdkIsSUFBSSxTQUFTLEdBQUcsYUFBYSxDQUFDLGlCQUFpQixFQUFFLENBQUM7UUFDbEQsSUFBSSxZQUFZLEdBQUcsY0FBYyxDQUFDLGtDQUFrQyxDQUFFLFNBQVMsQ0FBQyxZQUFZLEVBQUUsU0FBUyxDQUFDLE9BQU8sQ0FBRSxDQUFDO1FBQ2xILElBQUksUUFBUSxHQUFHLGNBQWMsQ0FBQyxrQkFBa0IsQ0FBRSxTQUFTLENBQUMsWUFBWSxFQUFFLFNBQVMsQ0FBQyxTQUFTLENBQUUsQ0FBQztRQUNoRyxJQUFJLE1BQU0sR0FBRyxTQUFTLENBQUMsS0FBSyxDQUFDLGlCQUFpQixDQUFFLDJCQUEyQixDQUFhLENBQUM7UUFDekYsSUFBSSxRQUFRLEdBQUcsU0FBUyxDQUFDLEtBQUssQ0FBQyxpQkFBaUIsQ0FBRSxzQkFBc0IsQ0FBYSxDQUFDO1FBQ3RGLElBQUssU0FBUyxDQUFDLEtBQUssQ0FBQyxJQUFJLEVBQUUsQ0FBQyx3QkFBd0IsRUFDMUQ7WUFDQyxTQUFTLENBQUMsS0FBSyxDQUFDLElBQUksRUFBRSxDQUFDLHdCQUF3QixHQUFJLElBQUksQ0FBQztTQUN4RDtRQUVLLFFBQVEsQ0FBQyxXQUFXLENBQUUsT0FBTyxFQUFFLEVBQUUsQ0FBRSxDQUFDO1FBRXBDLElBQUksT0FBTyxHQUFHLGNBQWMsQ0FBQyxlQUFlLENBQUUsU0FBUyxDQUFDLFlBQVksRUFBRSxTQUFTLENBQUMsT0FBTyxDQUFFLENBQUM7UUFFMUYsSUFBSyxDQUFDLE9BQU8sRUFDbkI7WUFFQyxNQUFNLENBQUMsUUFBUSxDQUFFLHFDQUFxQyxDQUFFLENBQUM7WUFDaEQsU0FBUyxDQUFDLEtBQUssQ0FBQyxpQkFBaUIsQ0FBRSxZQUFZLEVBQUUsQ0FBQyxDQUFDLFFBQVEsQ0FBRSxzQkFBc0IsQ0FBRSxDQUFDLENBQUM7U0FDaEc7YUFFVSxJQUFLLENBQUMsUUFBUSxJQUFJLE9BQU8sRUFDOUI7WUFDSSxRQUFRLENBQUMsV0FBVyxDQUFFLE9BQU8sRUFBRSxZQUFZLENBQUUsQ0FBQztZQUM5QyxNQUFNLENBQUMsUUFBUSxDQUFFLHFDQUFxQyxDQUFFLENBQUM7WUFDekQsU0FBUyxDQUFDLEtBQUssQ0FBQyxpQkFBaUIsQ0FBRSxZQUFZLEVBQUcsQ0FBQyxDQUFDLFFBQVEsQ0FBRSx3QkFBd0IsQ0FBRSxDQUFFLENBQUM7U0FDOUY7YUFDSSxJQUFLLE9BQU8sSUFBSSxZQUFZLEdBQUcsQ0FBQyxFQUNyQztZQUVJLE1BQU0sQ0FBQyxRQUFRLENBQUUsb0NBQW9DLENBQUUsQ0FBQztZQUNqRSxTQUFTLENBQUMsS0FBSyxDQUFDLGlCQUFpQixDQUFFLE1BQU0sRUFBRSxVQUFVLENBQUMsOEJBQThCLENBQUUsWUFBWSxDQUFFLENBQUUsQ0FBQztZQUM5RixTQUFTLENBQUMsS0FBSyxDQUFDLGlCQUFpQixDQUFFLFlBQVksRUFBRyxDQUFDLENBQUMsUUFBUSxDQUFFLGVBQWUsRUFBRSxTQUFTLENBQUMsS0FBSyxDQUFFLENBQUUsQ0FBQztZQUU1RyxJQUFLLENBQUMsU0FBUyxDQUFDLEtBQUssQ0FBQyxJQUFJLEVBQUUsQ0FBQyx3QkFBd0IsRUFDckQ7Z0JBQ0MsU0FBUyxDQUFDLEtBQUssQ0FBQyxJQUFJLEVBQUUsQ0FBQyx3QkFBd0IsR0FBRyxDQUFDLENBQUMsUUFBUSxDQUFFLENBQUMsRUFBRSxHQUFFLEVBQUUsR0FBRSxXQUFXLEVBQUUsQ0FBQSxDQUFDLENBQUMsQ0FBQyxDQUFDO2FBQ3hGO1NBQ0s7YUFFUDtZQUVDLE1BQU0sQ0FBQyxRQUFRLENBQUUsb0NBQW9DLENBQUUsQ0FBQztZQUN4RCxTQUFTLENBQUMsS0FBSyxDQUFDLGlCQUFpQixDQUFFLE1BQU0sRUFBRSxVQUFVLENBQUMsOEJBQThCLENBQUUsRUFBRSxDQUFFLENBQUUsQ0FBQztZQUNwRixTQUFTLENBQUMsS0FBSyxDQUFDLGlCQUFpQixDQUFFLFlBQVksRUFBRyxDQUFDLENBQUMsUUFBUSxDQUFFLGVBQWUsRUFBRSxTQUFTLENBQUMsS0FBSyxDQUFFLENBQUUsQ0FBQztTQUM1RztJQUNDLENBQUM7SUFoRGUsNEJBQVcsY0FnRDFCLENBQUE7QUFDTCxDQUFDLEVBbkRTLGdCQUFnQixLQUFoQixnQkFBZ0IsUUFtRHpCIn0=