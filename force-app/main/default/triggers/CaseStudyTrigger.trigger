trigger CaseStudyTrigger on Case_Study__c (after insert, after update, after delete, after undelete) {
    TargetUpdateHelper.updateTargetsForActivity('Case Studies');
}
