const addSubscriptionButton = document.getElementById("add-subscription-button");
const subscriptionForm = document.getElementById("subscription-form");
const cancelSubscriptionButton = document.getElementById("cancel-subscription-button");

addSubscriptionButton.addEventListener("click", function () {
    subscriptionForm.hidden = false;
});

cancelSubscriptionButton.addEventListener("click", function () {
    subscriptionForm.hidden = true;
})