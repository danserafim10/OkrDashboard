trigger ContractTrigger on Contract (after insert, after update, after delete, after undelete) {
    TargetUpdateHelper.updateTargetsByType('Contracts');
}
