trigger GoogleReviewTrigger on Google_Review__c (after insert, after update, after delete, after undelete) {
    TargetUpdateHelper.updateTargetsForActivity('Google Reviews');
}
