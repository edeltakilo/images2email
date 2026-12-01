// ------------------------------------------------------------------
// SETTINGS - everything here is safe to be public. No passwords.
// Emails are sent through FormSubmit.co, which needs no login.
// See README.md for the one-time activation of each address.
// ------------------------------------------------------------------
var FORMSUBMIT_URL = "https://formsubmit.co/ajax/";
var RECIPIENTS = {
    erik: { name: "Erik", email: "edeltakilo@gmail.com" },
    kim: { name: "Kim", email: "erikdkieffer@gmail.com" }
};
var MAX_IMAGE_SIDE = 1600;               // photos are shrunk to this many pixels so the email stays small
var MAX_TOTAL_BYTES = 9 * 1024 * 1024;   // FormSubmit allows 10 MB of attachments per email

function showMessage(text, isError)
{
    var box = document.getElementById("result");
    box.textContent = text;
    box.className = isError ? "error" : "success";
}

// Shrinks a photo so a big phone picture does not make a huge email.
function prepareImage(file)
{
    return new Promise(function (resolve) {
        var url = URL.createObjectURL(file);
        var img = new Image();
        img.onload = function () {
            URL.revokeObjectURL(url);
            try {
                var scale = Math.min(1, MAX_IMAGE_SIDE / Math.max(img.width, img.height));
                var canvas = document.createElement("canvas");
                canvas.width = Math.round(img.width * scale);
                canvas.height = Math.round(img.height * scale);
                canvas.getContext("2d").drawImage(img, 0, 0, canvas.width, canvas.height);
                canvas.toBlob(function (blob) {
                    if (blob) {
                        resolve({ name: file.name.replace(/\.[^.]+$/, "") + ".jpg", blob: blob });
                    } else {
                        resolve({ name: file.name, blob: file });
                    }
                }, "image/jpeg", 0.85);
            } catch (e) {
                resolve({ name: file.name, blob: file });
            }
        };
        img.onerror = function () {
            URL.revokeObjectURL(url);
            resolve({ name: file.name, blob: file });
        };
        img.src = url;
    });
}

async function compute()
{
    var customerBox = document.getElementById("customer");
    var orderBox = document.getElementById("order");
    var customer = customerBox.value.trim();
    var order = orderBox.value.trim();

    if (customer === "")
    {
        showMessage("Enter a Customer", true);
        customerBox.focus();
        return;
    }
    if (order === "")
    {
        showMessage("Enter the Order Number", true);
        orderBox.focus();
        return;
    }

    var picked = document.querySelector('input[name="pick"]:checked');
    if (!picked)
    {
        showMessage("Choose a person", true);
        return;
    }
    var person = RECIPIENTS[picked.value];

    var button = document.getElementById("send");
    button.disabled = true;
    showMessage("Sending...", false);

    try
    {
        var files = Array.prototype.slice.call(document.getElementById("images").files);
        var attachments = await Promise.all(files.map(prepareImage));

        var total = 0;
        attachments.forEach(function (a) { total += a.blob.size; });
        if (total > MAX_TOTAL_BYTES)
        {
            showMessage("The photos are too large to email together. Please send fewer photos.", true);
            return;
        }

        var form = new FormData();
        form.append("Customer", customer);
        form.append("Order Number", order);
        form.append("Message", "The order " + order + " for " + customer + " is ready to ship.");
        form.append("_subject", "Order " + order + " for " + customer + " is ready to ship");
        form.append("_template", "table");
        form.append("_captcha", "false");
        attachments.forEach(function (a, i) {
            form.append(i === 0 ? "attachment" : "attachment" + (i + 1), a.blob, a.name);
        });

        var response = await fetch(FORMSUBMIT_URL + encodeURIComponent(person.email), {
            method: "POST",
            headers: { "Accept": "application/json" },
            body: form
        });
        var data = await response.json();

        if (response.ok && (data.success === true || data.success === "true"))
        {
            var box = document.getElementById("result");
            box.className = "success";
            box.textContent = "The order " + order + " for " + customer + " was sent to " + person.name + ". ";
            var link = document.createElement("a");
            link.href = "https://www.prodeckparts.com";
            link.textContent = "Start over? Click Here.";
            box.appendChild(link);
        }
        else
        {
            showMessage("The email was NOT sent: " + (data.message || "error " + response.status), true);
        }
    }
    catch (error)
    {
        showMessage("The email was NOT sent: " + error.message, true);
    }
    finally
    {
        button.disabled = false;
    }
}
