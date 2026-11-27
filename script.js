const JSON_File = "customersession.json";

const sessionColumns = [
    "SessionID", "ComputerID", "CustomerName", "SessionDate", "StartTime", "Duration", "TotalAmount"
];


const sessionLabels = {
    SessionID: "Session ID",
    ComputerID: "Computer ID",
    CustomerName: "Customer Name",
    SessionDate: "Session Date",
    StartTime: "Start Time",
    Duration: "Duration",
    TotalAmount: "Total Amount"
};

const jsonContainer = document.getElementById("jsonContainer");
const jsonStatus = document.getElementById("jsonStatus");
const jsonCount = document.getElementById("jsonCount");
const jsonSearch = document.getElementById("jsonSearch");


let allSessions = [];
let jsonView = "none";

function setStatus(element, message, type) {
    element.textContent = message;
    element.className ="status" + type;
}
function setCount(element, message) {
    element.textContent = message;
}
function resetContainer(container, extraClass) {
    container.textContent = "";
    container.className = "container-box" + extraClass;
}

function loadSessions(jsonText) {
    console.log("Loading sessions from JSON file...");

    let data;
    try {
        data = JSON.parse(jsonText);
    } catch (parseError) {
        console.log("Error parsing JSON data: " + parseError.message);
        throw new Error("Failed to parse JSON data: " + parseError.message);
    }
    if (!data || !Array.isArray(data.CustomerSessions)) {
        console.log("Error: JSON must have a CustomerSessions array.");
        throw new Error("JSON data is not an array.");
    }
    allSessions = data.CustomerSessions;
    console.log("Successfully loaded " + allSessions.length + " sessions from JSON file.");
    return allSessions;
}

function formatCell(column, value) {
    if (value === null || value === undefined) {
        return "-";
    }
    if (column === "TotalAmount" && typeof value === "number") {
        return "Php " + value.toFixed(2);
    }
    return String(value);
}

function buildTable(rows, columns) {
    const table = document.createElement("table");
    const headRow = table.insertRow();

    for (const col of columns) {
        const th = document.createElement("th");
        th.textContent = sessionLabels[col] || col;
        headRow.appendChild(th);
    }

    for (const row of rows) {
        const tr = table.insertRow();
        for (const col of columns) {
            const td = tr.insertCell();
            td.textContent = formatCell(col, row[col]);
        }
    }
    return table;
}

function renderTable(rows) {
    console.log("Rendering table..." + rows.length + " row(s)..");
    resetContainer(jsonContainer, "sessions-table");

    if (rows.length === 0) {
        jsonContainer.textContent = "No sessions found.";
        setCount(jsonCount, "Showing 0 of " + allSessions.length + " sessions");
        console.log("No sessions found.");
        return;
    }

    jsonContainer.appendChild(buildTable(rows, sessionColumns));
    setCount(jsonCount, "Showing " + rows.length + " of " + allSessions.length + " sessions");
    console.log("Table rendered successfully.");
}


function filterSessions(term) {
    const searchTerm = String(term || "").toLowerCase();
    return allSessions.filter(function(session) {
        let text = "";
        for (const col of sessionColumns) {
            text += formatCell(col, session[col]) + " ";
        }
        return text.toLowerCase().includes(searchTerm);
    });
    
}
async function generateJson() {
    console.log("Generating JSON file...");
    setStatus(jsonStatus, "Loading customers from " + JSON_File + "...", "loading");

    try {
        const response = await fetch(JSON_File);
        console.log("Response status: " + response.status);

        if (!response.ok) {
            console.log("File not found or server error (status " + response.status + ")");
            throw new Error("Could not load " + JSON_File + " (status " + response.status + ").");
        }

        const jsonText = await response.text();
        loadSessions(jsonText);      
        jsonSearch.value = "";
        renderTable(allSessions);
        jsonView = "rendered";
        setStatus(jsonStatus, "Successfully loaded " + allSessions.length + " sessions.", "success");
        console.log("[JSON] Generated JSON file successfully.");
    } catch (error) {
        console.log("Error generating JSON file: " + error.message);
        allSessions = [];                
        jsonView = "none";
        resetContainer(jsonContainer, "");
        setCount(jsonCount, "");
        setStatus(jsonStatus, "Error: " + error.message, "error");
    }
} 


async function showRawJson() {
    console.log("Showing raw JSON data...");
    setStatus(jsonStatus, "Loading raw JSON from " + JSON_File + "...", "loading");
    try{
        const response = await fetch(JSON_File);
        if (!response.ok) {
            console.log("File not found or server error (status " + response.status + ")");
            throw new Error("Could not load " + JSON_File + " (status " + response.status + ").");
    }
    const jsonText = await response.text();
    resetContainer(jsonContainer, "raw-json");
    const pre = document.createElement("pre");
    pre.textContent = jsonText;
    jsonContainer.appendChild(pre);
    setCount(jsonCount, "Showing raw JSON data.");
    jsonView = "raw";
    setStatus(jsonStatus, "Successfully loaded raw JSON data.", "success");
    console.log("[JSON] Raw JSON data displayed successfully.");    
    }catch (error) {
        console.log("raw file display error: " + error.message);
        jsonView = "none";
        resetContainer(jsonContainer, "");
        setCount(jsonCount, "");
        setStatus(jsonStatus, "Error: " + error.message, "error");
  }
}


function clearJson() {
    console.log("Clearing JSON data...");
    resetContainer(jsonContainer, "");
    setCount(jsonCount, "");
    setStatus(jsonStatus,"","" );
    jsonSearch.value = "";
    allSessions = [];
    jsonView = "none";
    console.log("JSON data cleared.");
}


document.getElementById("jsonGenerate").addEventListener("click", generateJson);
document.getElementById("jsonClear").addEventListener("click", clearJson);
document.getElementById("jsonRaw").addEventListener("click", showRawJson);

jsonSearch.addEventListener("input", function (event) {
    console.log("Search typed: " + event.target.value);
    if (jsonView !== "rendered") {
        console.log("Search ignored: click Generate first.");
        setStatus(jsonStatus, "Click Generate first, then search.", "info");
        return;
    }
    renderTable(filterSessions(event.target.value));
});

console.log("script.js loaded.");