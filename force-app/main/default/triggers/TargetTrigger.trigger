trigger TargetTrigger on Target__c (after insert, after update, after delete, after undelete) {
    TargetUpdateHelper.updateKeyResultStatus(Trigger.new, Trigger.old);
}
