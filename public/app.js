const addSubscriptionButton = document.getElementById("addSubscriptionButton");
const subscriptionForm = document.getElementById("subscriptionForm");
const cancelSubscriptionButton = document.getElementById("cancelSubscriptionButton");

addSubscriptionButton.addEventListener("click", function () {
    subscriptionForm.hidden = false;
});

cancelSubscriptionButton.addEventListener("click", function () {
    subscriptionForm.hidden = true;
})

subscriptionForm.addEventListener("submit", function (event) {
    event.preventDefault();

    const formData = new FormData(subscriptionForm);
    const subscription = {
        subscriptionName: formData.get("subscriptionName"),
        category: formData.get("category"),
        amountPerPayment: Number(formData.get("amountPerPayment")),
        frequency: formData.get("frequency"),
        importance: Number(formData.get("importance")),
        startDate: formData.get("startDate")
    };

    console.log(subscription);




});
