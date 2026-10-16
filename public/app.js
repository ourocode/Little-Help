const addSubscriptionButton = document.getElementById("add-subscription-button");
const subscriptionForm = document.getElementById("subscription-form");

addSubscriptionButton.addEventListener("click", function () {
    subscriptionForm.hidden = false;
});