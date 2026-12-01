// ------------------------------------------------------------------
// SETTINGS - everything here is safe to be public.
// The mail server login is NOT stored in this file. It lives inside the
// SMTPJS secure token below, which only works from the website address
// you locked it to. See README.md for how to create the token.
// ------------------------------------------------------------------
var SECURE_TOKEN = "PASTE-YOUR-SMTPJS-SECURE-TOKEN-HERE";
var FROM_ADDRESS = "no-reply@prodeckparts.com";
var RECIPIENTS = {
    erik: { name: "Erik", email: "edeltakilo@gmail.com" },
    kim: { name: "Kim", email: "erikdkieffer@gmail.com" }
};
var MAX_IMAGE_SIDE = 1600; // photos are shrunk to this many pixels so the email stays small

function showMessage(text, isError)
{
    var box = document.getElementById("result");
    box.textContent = text;
    box.className = isError ? "error" : "success";
}

function readAsDataURL(file)
{
    return new Promise(function (resolve, reject) {
        var reader = new FileReader();
        reader.onload = function () { resolve(reader.result); };
        reader.onerror = function () { reject(new Error("Could not read " + file.name)); };
        reader.readAsDataURL(file);
    });
}

// Shrinks a photo so a big phone picture does not make a huge email.
function prepareImage(file)
{
    return readAsDataURL(file).then(function (dataUrl) {
        return new Promise(function (resolve) {
            var img = new Image();
            img.onload = function () {
                try {
                    var scale = Math.min(1, MAX_IMAGE_SIDE / Math.max(img.width, img.height));
                    var canvas = document.createElement("canvas");
                    canvas.width = Math.round(img.width * scale);
                    canvas.height = Math.round(img.height * scale);
                    canvas.getContext("2d").drawImage(img, 0, 0, canvas.width, canvas.height);
                    resolve({
                        name: file.name.replace(/\.[^.]+$/, "") + ".jpg",
                        data: canvas.toDataURL("image/jpeg", 0.85)
                    });
                } catch (e) {
                    resolve({ name: file.name, data: dataUrl });
                }
            };
            img.onerror = function () { resolve({ name: file.name, data: dataUrl }); };
            img.src = dataUrl;
        });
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

    if (SECURE_TOKEN.indexOf("PASTE-YOUR") === 0)
    {
        showMessage("This form is not set up yet: the SMTPJS secure token is missing. See README.md.", true);
        return;
    }

    var button = document.getElementById("send");
    button.disabled = true;
    showMessage("Sending...", false);

    try
    {
        var files = Array.prototype.slice.call(document.getElementById("images").files);
        var attachments = await Promise.all(files.map(prepareImage));

        var message = {
            SecureToken: SECURE_TOKEN,
            To: person.email,
            From: FROM_ADDRESS,
            Subject: "Order " + order + " for " + customer + " is ready to ship",
            Body: "The order " + order + " for " + customer + " is ready to ship."
        };
        if (attachments.length > 0)
        {
            message.Attachments = attachments;
        }

        var response = await Email.send(message);

        if (response === "OK")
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
            showMessage("The email was NOT sent: " + response, true);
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
