trigger LeadTrigger on Lead (after insert, after update, after delete, after undelete) {
    TargetUpdateHelper.updateTargetsByType('LinkedIn Leads');
}
