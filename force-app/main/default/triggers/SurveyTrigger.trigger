trigger SurveyTrigger on Survey__c (after insert, after update, after delete, after undelete) {
    TargetUpdateHelper.updateTargetsForActivity('Surveys');
}
