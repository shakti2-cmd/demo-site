/**
 * AI Quote Engine — noelayala.dev (Phase 2 Google Apps Script Router)
 * Bound Spreadsheet ID: 1H5k_2CG2AP2X5M00OzhJZ_a6o6M7a-o52IBgO4E1rIw
 *
 * Zero hardcoded secrets. Configure optional/required keys in:
 *   Project Settings -> Script Properties
 *   - NOTIFY_EMAIL        (optional; defaults to Session.getActiveUser().getEmail())
 *   - TELEGRAM_BOT_TOKEN       (optional; Agency Telegram Bot API token)
 *   - TELEGRAM_CHAT_ID         (optional; Agency Telegram chat/channel ID)
 *   - DEMO_TELEGRAM_BOT_TOKEN  (optional; Demo Showcase Telegram Bot API token)
 *   - DEMO_TELEGRAM_CHAT_ID    (optional; Demo Showcase Telegram chat/channel ID)
 *   - APPS_SCRIPT_SECRET  (optional; shared secret checked on doPost when set)
 *
 * Deploy as Web App:
 *   Execute as: Me
 *   Who has access: Anyone
 */

const LEADS_SHEET_NAME = "Leads";
const SETTINGS_SHEET_NAME = "Settings & Pricing";
const DEMO_SHEET_NAME = "Demo";

/**
 * GET /exec — Returns structured JSON from the "Settings & Pricing" tab (A2:B).
 */
function doGet(e) {
  try {
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const sheet = ss.getSheetByName(SETTINGS_SHEET_NAME);
    const rawMap = {};
    if (sheet) {
      const lastRow = sheet.getLastRow();
      if (lastRow >= 2) {
        const rows = sheet.getRange(2, 1, lastRow - 1, 2).getValues();
        for (let i = 0; i < rows.length; i++) {
          const key = String(rows[i][0] || "").trim();
          const val = String(rows[i][1] || "").trim();
          if (key) {
            rawMap[key] = val;
          }
        }
      }
    }

    const businessName = rawMap["Business_Name"] || "";
    const allowedRegions = rawMap["Allowed_Regions"] || "ALL";
    const baseTiersRaw = rawMap["Base_Tiers"] || "";
    const surchargesRaw = rawMap["Surcharges_And_Addons"] || "";
    const aiRules = rawMap["AI_Rules"] || "";
    const aiModel = rawMap["AI_Model"] || "";

    const settingsPayload = Object.assign({}, rawMap, {
      Business_Name: businessName,
      Allowed_Regions: allowedRegions,
      Base_Tiers: baseTiersRaw,
      Surcharges_And_Addons: surchargesRaw,
      AI_Rules: aiRules,
      AI_Model: aiModel,
      parsed: {
        baseTiers: splitPipeList_(baseTiersRaw),
        surchargesAndAddons: splitPipeList_(surchargesRaw),
      },
    });

    const demos = {};
    const demoSheet = ss.getSheetByName(DEMO_SHEET_NAME);
    if (demoSheet) {
      const demoLastRow = demoSheet.getLastRow();
      const demoLastCol = Math.max(9, demoSheet.getLastColumn());
      if (demoLastRow >= 2) {
        const headers = demoSheet.getRange(1, 1, 1, demoLastCol).getValues()[0].map(function (h) {
          return String(h || "").trim();
        });
        const demoRows = demoSheet.getRange(2, 1, demoLastRow - 1, demoLastCol).getValues();
        for (let i = 0; i < demoRows.length; i++) {
          const clientId = String(demoRows[i][0] || "").trim().toLowerCase();
          if (!clientId) continue;
          const dBase = String(demoRows[i][3] || "").trim();
          const dSurcharges = String(demoRows[i][4] || "").trim();
          const dStarters = String(demoRows[i][6] || "").trim();
          const baseLocation = String(demoRows[i][7] || "").trim();
          const baseCoords = String(demoRows[i][8] || "").trim();
          const entry = {
            Client_ID: clientId,
            Business_Name: String(demoRows[i][1] || "").trim(),
            Allowed_Regions: String(demoRows[i][2] || "ALL").trim() || "ALL",
            Base_Tiers: dBase,
            Surcharges_And_Addons: dSurcharges,
            AI_Rules: String(demoRows[i][5] || "").trim(),
            Starter_Prompts: splitPipeList_(dStarters),
            Base_Location: baseLocation,
            Base_Coords: baseCoords,
            parsed: {
              baseTiers: splitPipeList_(dBase),
              surchargesAndAddons: splitPipeList_(dSurcharges),
              baseLocation: baseLocation,
              baseCoords: baseCoords,
            },
          };
          for (let c = 7; c < demoLastCol; c++) {
            const colKey = headers[c];
            if (colKey && !(colKey in entry)) {
              entry[colKey] = String(demoRows[i][c] || "").trim();
            }
          }
          demos[clientId] = entry;
        }
      }
    }

    // Phase 2 Dual-Read Bridge: Scan itemized client tabs named "demo_<clientId>"
    const allSheets = ss.getSheets();
    for (let s = 0; s < allSheets.length; s++) {
      const sh = allSheets[s];
      const shName = String(sh.getName() || "").trim();
      if (!/^demo_/i.test(shName)) continue;
      const clientId = shName.replace(/^demo_/i, "").trim().toLowerCase();
      if (!clientId) continue;

      const sLastRow = sh.getLastRow();
      const sLastCol = Math.max(5, sh.getLastColumn());
      if (sLastRow < 2) continue;

      // Top profile key-value rows (A2:B7)
      const profileRowCount = Math.min(6, sLastRow - 1);
      const profileRows = sh.getRange(2, 1, profileRowCount, 2).getValues();
      const profile = {};
      for (let r = 0; r < profileRows.length; r++) {
        const k = String(profileRows[r][0] || "").trim();
        const v = String(profileRows[r][1] || "").trim();
        if (k) profile[k] = v;
      }

      // Locate itemized header row (expected row 9: Category | Service / Fee Item | ...)
      let headerRowIdx = 9;
      const scanEnd = Math.min(sLastRow, 15);
      const scanVals = sh.getRange(1, 1, scanEnd, 2).getValues();
      for (let r = 0; r < scanVals.length; r++) {
        const c0 = String(scanVals[r][0] || "").trim().toLowerCase();
        const c1 = String(scanVals[r][1] || "").trim().toLowerCase();
        if (c0 === "category" && c1.indexOf("service") !== -1) {
          headerRowIdx = r + 1;
          break;
        }
      }

      const items = [];
      if (sLastRow > headerRowIdx) {
        const itemRows = sh.getRange(headerRowIdx + 1, 1, sLastRow - headerRowIdx, Math.min(5, sLastCol)).getValues();
        for (let r = 0; r < itemRows.length; r++) {
          const cat = String(itemRows[r][0] || "").trim();
          const item = String(itemRows[r][1] || "").trim();
          const unit = String(itemRows[r][2] || "").trim();
          const rawPrice = itemRows[r][3];
          const numPrice = typeof rawPrice === "number"
            ? rawPrice
            : Number(String(rawPrice || "").replace(/[^0-9.-]/g, ""));
          const price = isFinite(numPrice) ? numPrice : 0;
          const notes = String(itemRows[r][4] || "").trim();
          if (!cat && !item) continue;
          items.push({
            category: cat,
            item: item,
            unit: unit,
            price: price,
            notes: notes,
          });
        }
      }

      if (!Object.keys(profile).length && !items.length) continue;

      const prev = demos[clientId] || {};
      const baseList = [];
      const surchargeList = [];
      for (let j = 0; j < items.length; j++) {
        const it = items[j];
        const priceLabel = "$" + it.price.toFixed(2);
        const line = it.item + " (" + priceLabel + (it.unit ? " / " + it.unit : "") + (it.notes ? " — " + it.notes : "") + ")";
        if (/base|tier|package|statutory|consultation/i.test(it.category)) {
          baseList.push(line);
        } else {
          surchargeList.push(line);
        }
      }

      const baseTiersStr = baseList.length ? baseList.join(" | ") : (prev.Base_Tiers || "");
      const surchargesStr = surchargeList.length ? surchargeList.join(" | ") : (prev.Surcharges_And_Addons || "");
      const businessNameVal = profile["Business_Name"] || prev.Business_Name || "";
      const baseLocationVal = profile["Base_Location"] || prev.Base_Location || "";
      const baseCoordsVal = profile["Base_Coords"] || prev.Base_Coords || "";
      const allowedRegionsVal = profile["Allowed_Regions"] || prev.Allowed_Regions || "ALL";
      const aiRulesVal = profile["AI_Rules"] || prev.AI_Rules || "";
      const startersVal = profile["Starter_Prompts"]
        ? splitPipeList_(profile["Starter_Prompts"])
        : (prev.Starter_Prompts || []);

      demos[clientId] = Object.assign({}, prev, {
        Client_ID: clientId,
        Business_Name: businessNameVal,
        Allowed_Regions: allowedRegionsVal,
        Base_Tiers: baseTiersStr,
        Surcharges_And_Addons: surchargesStr,
        AI_Rules: aiRulesVal,
        Starter_Prompts: startersVal,
        Base_Location: baseLocationVal,
        Base_Coords: baseCoordsVal,
        items: items,
        parsed: {
          baseTiers: baseList.length ? baseList : splitPipeList_(baseTiersStr),
          surchargesAndAddons: surchargeList.length ? surchargeList : splitPipeList_(surchargesStr),
          baseLocation: baseLocationVal,
          baseCoords: baseCoordsVal,
        },
      });
    }

    // v0.159.0: Read itemized "agency_pricing" tab (A2:B5 profile + A8:E items) with fallback to Settings & Pricing
    const agencyItems = [];
    const agencySheet = ss.getSheetByName("agency_pricing");
    if (agencySheet) {
      const aLastRow = agencySheet.getLastRow();
      const aLastCol = Math.max(5, agencySheet.getLastColumn());
      if (aLastRow >= 2) {
        const aProfCount = Math.min(4, aLastRow - 1);
        const aProfRows = agencySheet.getRange(2, 1, aProfCount, 2).getValues();
        for (let r = 0; r < aProfRows.length; r++) {
          const k = String(aProfRows[r][0] || "").trim();
          const v = String(aProfRows[r][1] || "").trim();
          if (k && v) settingsPayload[k] = v;
        }
        let aHeaderRow = 7;
        const aScanEnd = Math.min(aLastRow, 12);
        const aScanVals = agencySheet.getRange(1, 1, aScanEnd, 2).getValues();
        for (let r = 0; r < aScanVals.length; r++) {
          const c0 = String(aScanVals[r][0] || "").trim().toLowerCase();
          const c1 = String(aScanVals[r][1] || "").trim().toLowerCase();
          if (c0 === "category" && (c1.indexOf("service") !== -1 || c1.indexOf("item") !== -1 || c1.indexOf("plan") !== -1)) {
            aHeaderRow = r + 1;
            break;
          }
        }
        if (aLastRow > aHeaderRow) {
          const aRows = agencySheet.getRange(aHeaderRow + 1, 1, aLastRow - aHeaderRow, Math.min(5, aLastCol)).getValues();
          for (let r = 0; r < aRows.length; r++) {
            const cat = String(aRows[r][0] || "").trim();
            const item = String(aRows[r][1] || "").trim();
            const billing = String(aRows[r][2] || "").trim();
            const rawPrice = aRows[r][3];
            const numPrice = typeof rawPrice === "number"
              ? rawPrice
              : Number(String(rawPrice || "").replace(/[^0-9.-]/g, ""));
            const price = isFinite(numPrice) ? numPrice : 0;
            const notes = String(aRows[r][4] || "").trim();
            if (!cat && !item) continue;
            agencyItems.push({
              category: cat,
              item: item,
              billing: billing,
              price: price,
              notes: notes,
            });
          }
        }
      }
    }

    return jsonResponse({
      ok: true,
      updatedAt: new Date().toISOString(),
      settings: settingsPayload,
      agencyItems: agencyItems,
      demos: demos,
    });
  } catch (err) {
    return jsonResponse({ ok: false, error: String(err && err.message ? err.message : err) });
  }
}

/**
 * POST /exec — Validates optional secret, appends lead to "Leads", emails NOTIFY_EMAIL,
 * and sends a Telegram alert when TELEGRAM_BOT_TOKEN + TELEGRAM_CHAT_ID are configured.
 */
function doPost(e) {
  try {
    const props = PropertiesService.getScriptProperties();
    const expectedSecret = (props.getProperty("APPS_SCRIPT_SECRET") || "").trim();

    let payload = {};
    if (e && e.postData && e.postData.contents) {
      payload = JSON.parse(e.postData.contents);
    }

    if (expectedSecret) {
      const providedSecret = String(
        payload.secret || (e && e.parameter && e.parameter.secret) || ""
      ).trim();
      if (providedSecret !== expectedSecret) {
        return jsonResponse({ ok: false, error: "Unauthorized: invalid APPS_SCRIPT_SECRET" });
      }
    }

    const name = String(payload.name || "").trim();
    const phone = String(payload.phone || "").trim();
    const email = String(payload.email || "").trim();
    const zip = String(payload.zip || "").trim();
    const pinnedCoords = String(payload.pinnedCoords || "").trim();
    const mapsQuery = String(payload.mapsQuery || "").trim();
    const imageBase64 = String(payload.imageBase64 || "").trim();
    const imageMimeType = String(payload.imageMimeType || "image/jpeg").trim();
    const imageFilename = String(payload.imageFilename || "lead-photo.jpg").trim();
    const originalWebpBase64 = String(payload.originalWebpBase64 || "").trim();
    const originalWebpFilename = String(payload.originalWebpFilename || "").trim();
    let driveFolderPath = String(
      payload.driveFolderPath ||
        "01_Apps_Automations/04_website_factory/_websites/00_demo-sites/clients/apex-haul-junk-removal/lead-photos"
    ).trim();
    if (driveFolderPath.indexOf("04_website_factory/") === 0) {
      driveFolderPath = "01_Apps_Automations/" + driveFolderPath;
    }
    let summary = String(payload.summary || "").trim();
    const estimateRange = String(payload.estimateRange || "").trim();
    const grandTotal = String(payload.grandTotal || payload.estimateRange || "").trim();
    const preferredWindow = String(payload.preferredWindow || "").trim();
    const aiNotes = String(payload.aiNotes || "").trim();

    if (!name && !phone && !email) {
      return jsonResponse({
        ok: false,
        error: "Missing required contact info (provide at least name, phone, or email).",
      });
    }

    const isDemoLead =
      String(payload.leadType || "").toLowerCase() === "demo" ||
      /^\[DEMO:/i.test(summary);
    const targetSheetName = isDemoLead ? "demo_leads" : LEADS_SHEET_NAME;

    const ss = SpreadsheetApp.getActiveSpreadsheet();
    let targetSheet = ss.getSheetByName(targetSheetName);
    if (!targetSheet) {
      if (isDemoLead) {
        targetSheet = ss.insertSheet(targetSheetName);
        targetSheet.appendRow([
          "Timestamp",
          "Name",
          "Phone",
          "Email",
          "Location / Timezone",
          "Items / Photo Summary",
          "Estimated Price Range",
          "Preferred Call Window (Local & PHT)",
          "Status",
          "AI Notes / Guidance Given",
          "Photo Folder Link",
        ]);
      } else {
        return jsonResponse({ ok: false, error: "Sheet not found: " + targetSheetName });
      }
    }

    const tz = Session.getScriptTimeZone() || "UTC";
    const now = new Date();
    const timestamp = Utilities.formatDate(now, tz, "yyyy-MM-dd HH:mm:ss");
    const dateStamp = Utilities.formatDate(now, tz, "yyyy-MM-dd HH-mm");

    // v0.169.0: File 1-3 uploaded angle photos (angle-1-pile.jpg, etc. + optional .webp) + Lead-Summary.txt
    const rawImagesList = Array.isArray(payload.images) && payload.images.length
      ? payload.images.slice(0, 3)
      : imageBase64
      ? [{ imageBase64: imageBase64, imageMimeType: imageMimeType, imageFilename: imageFilename, originalWebpBase64: originalWebpBase64, originalWebpFilename: originalWebpFilename }]
      : [];
    const photoBlobs = [];
    let driveFolderUrl = "";
    let driveWarning = "";
    if (rawImagesList.length) {
      try {
        const sanitizeFolderPart = function (v) {
          return String(v || "").replace(/[\\/:*?"<>|]+/g, "-").replace(/\s+/g, " ").trim().slice(0, 60);
        };
        const leadFilePrefix = (sanitizeFolderPart(name).replace(/\s+/g, "-") || "Client-Lead").slice(0, 32);

        const overrideFolderId = (props.getProperty("APEX_LEAD_PHOTOS_FOLDER_ID") || "").trim();
        let rootPhotosFolder = null;
        if (overrideFolderId) {
          try {
            rootPhotosFolder = DriveApp.getFolderById(overrideFolderId);
          } catch (idErr) {
            driveWarning = "APEX_LEAD_PHOTOS_FOLDER_ID fallback: " + String(idErr && idErr.message ? idErr.message : idErr);
          }
        }
        if (!rootPhotosFolder) {
          const segments = driveFolderPath
            .split("/")
            .map(function (s) { return s.trim(); })
            .filter(Boolean);
          rootPhotosFolder = getOrCreateNestedFolder_(
            segments.length
              ? segments
              : ["01_Apps_Automations", "04_website_factory", "_websites", "00_demo-sites", "clients", "apex-haul-junk-removal", "lead-photos"]
          );
        }
        const subName =
          dateStamp +
          " — " +
          (sanitizeFolderPart(name) || "Client Lead") +
          (grandTotal ? " (" + sanitizeFolderPart(grandTotal) + ")" : "");
        const leadFolder = rootPhotosFolder.createFolder(subName);

        for (let idx = 0; idx < rawImagesList.length; idx++) {
          const item = rawImagesList[idx];
          const b64 = String(item.imageBase64 || "").replace(/^data:[^;]+;base64,/i, "").replace(/\s+/g, "");
          if (!b64) continue;
          const mime = String(item.imageMimeType || "image/jpeg").trim();
          const bytes = Utilities.base64Decode(b64);
          const angleTag = rawImagesList.length > 1 ? "angle-" + (idx + 1) + "-pile.jpg" : leadFilePrefix + "-pile.jpg";
          const blob = Utilities.newBlob(bytes, mime, angleTag);
          leadFolder.createFile(blob);
          photoBlobs.push(blob);

          const webpB64 = String(item.originalWebpBase64 || "").replace(/^data:[^;]+;base64,/i, "").replace(/\s+/g, "");
          if (webpB64) {
            try {
              const webpBytes = Utilities.base64Decode(webpB64);
              const webpName = rawImagesList.length > 1 ? "angle-" + (idx + 1) + "-original.webp" : leadFilePrefix + "-original.webp";
              leadFolder.createFile(Utilities.newBlob(webpBytes, "image/webp", webpName));
            } catch (webpErr) {
              driveWarning = (driveWarning ? driveWarning + " | " : "") + "WebP #" + (idx + 1) + " skipped: " + String(webpErr && webpErr.message ? webpErr.message : webpErr);
            }
          }
        }

        const txtContent = [
          "Lead Summary — " + timestamp,
          "========================================",
          "Name: " + (name || "N/A"),
          "Phone: " + (phone || "N/A"),
          "Email: " + (email || "N/A"),
          "Photos Filed: " + photoBlobs.length,
          "Location / Timezone: " + (zip || "N/A"),
          pinnedCoords ? "Pinned Coords: " + pinnedCoords : "",
          "Preferred Window: " + (preferredWindow || "N/A"),
          "Estimate: " + (estimateRange || "N/A"),
          "Grand Total: " + (grandTotal || "N/A"),
          "",
          "Summary:",
          summary || "N/A",
          "",
          "AI Notes / Guidance:",
          aiNotes || "N/A",
        ].filter(function (line, idx) { return line !== "" || idx >= 11; }).join("\n");
        leadFolder.createFile("Lead-Summary.txt", txtContent, MimeType.PLAIN_TEXT);

        driveFolderUrl = leadFolder.getUrl();

        try {
          leadFolder.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
        } catch (shareErr) {
          driveWarning = (driveWarning ? driveWarning + " | " : "") + "Sharing restricted: " + String(shareErr && shareErr.message ? shareErr.message : shareErr);
          Logger.log("Drive folder public link skipped: " + shareErr);
        }
      } catch (driveErr) {
        driveWarning = "Drive filing failed: " + String(driveErr && driveErr.message ? driveErr.message : driveErr);
        Logger.log("Drive photo filing skipped/failed: " + driveErr);
      }
    }

    const rowValues = [
      timestamp,
      escapeFormula_(name),
      escapeFormula_(phone),
      escapeFormula_(email),
      escapeFormula_(zip),
      escapeFormula_(summary),
      escapeFormula_(estimateRange),
      escapeFormula_(preferredWindow),
      "New Lead",
      escapeFormula_(aiNotes),
    ];
    if (isDemoLead) {
      rowValues.push(driveFolderUrl || "");
    }

    targetSheet.appendRow(rowValues);
    const appendedRow = targetSheet.getLastRow();

    // 1. Gmail Alert
    let emailSent = false;
    try {
      const notifyEmail =
        (props.getProperty("NOTIFY_EMAIL") || "").trim() ||
        Session.getActiveUser().getEmail();
      if (notifyEmail) {
        const subject = "New AI Quote Lead: " + (name || phone || email) + (estimateRange ? " (" + estimateRange + ")" : "");
        const telHref = buildTelHref_(phone);
        const formattedNotes = formatAiNotesForEmail_(aiNotes);
        const plainBody = [
          "New AI Quote Engine Lead (noelayala.dev)",
          "----------------------------------------",
          "Timestamp: " + timestamp,
          "Name: " + (name || "N/A"),
          "Phone: " + (phone || "N/A"),
          "Email: " + (email || "N/A"),
          "Location / Timezone: " + (zip || "N/A"),
          "Estimated Price Range: " + (estimateRange || "N/A"),
          "Grand Total: " + (grandTotal || "N/A"),
          "Preferred Window: " + (preferredWindow || "N/A"),
          "Items / Mini-Receipt:\n" + (summary || "N/A"),
          driveFolderUrl ? "Photo Folder: " + driveFolderUrl : "",
          "AI Notes Given:\n" + formattedNotes.plain,
          "Sheet Row: " + targetSheetName + " #" + appendedRow,
        ].filter(Boolean).join("\n");

        const phoneHtml = phone
          ? '<a href="' + escapeHtml_(telHref) + '">' + escapeHtml_(phone) + "</a>"
          : "N/A";
        const emailHtml = email
          ? '<a href="mailto:' + escapeHtml_(email) + '">' + escapeHtml_(email) + "</a>"
          : "N/A";
        const photoFolderRowHtml = driveFolderUrl
          ? rowHtml_(
              "Photo Folder",
              '<a href="' +
                escapeHtml_(driveFolderUrl) +
                '" style="display:inline-block;padding:6px 12px;background:#166534;color:#ffffff;text-decoration:none;border-radius:6px;font-weight:700;font-size:13px;">Open Photo Folder in Drive</a>'
            )
          : "";

        const htmlBody =
          '<div style="font-family:Arial,sans-serif;line-height:1.5;color:#111827;">' +
          '<h2 style="margin:0 0 12px;color:#0f172a;">New AI Quote Lead — noelayala.dev</h2>' +
          '<table style="border-collapse:collapse;width:100%;max-width:600px;">' +
          rowHtml_("Timestamp", escapeHtml_(timestamp)) +
          rowHtml_("Name", escapeHtml_(name || "N/A")) +
          rowHtml_("Phone", phoneHtml) +
          rowHtml_("Email", emailHtml) +
          rowHtml_("Location / Timezone", escapeHtml_(zip || "N/A")) +
          rowHtml_("Estimated Range", "<strong>" + escapeHtml_(estimateRange || "N/A") + "</strong>") +
          rowHtml_("Grand Total", '<strong style="color:#6d28d9;font-size:15px;">' + escapeHtml_(grandTotal || "N/A") + "</strong>") +
          rowHtml_("Preferred Window", escapeHtml_(preferredWindow || "N/A")) +
          rowHtml_("Summary / Mini-Receipt", escapeHtml_(summary || "N/A").replace(/\r?\n/g, "<br>")) +
          photoFolderRowHtml +
          rowHtml_("AI Notes Given", formattedNotes.html) +
          rowHtml_("Sheet Row", escapeHtml_(targetSheetName) + " #" + appendedRow) +
          "</table>" +
          "</div>";

        GmailApp.sendEmail(notifyEmail, subject, plainBody, { htmlBody: htmlBody });
        emailSent = true;
      }
    } catch (mailErr) {
      Logger.log("GmailApp alert skipped/failed: " + mailErr);
    }

    // 2. Optional Dual-Bot HTML Telegram Lead Card (never fails the Sheet write; demos never leak to agency bot)
    let telegramSent = false;
    try {
      const botToken = (
        props.getProperty(isDemoLead ? "DEMO_TELEGRAM_BOT_TOKEN" : "TELEGRAM_BOT_TOKEN") || ""
      ).trim();
      const chatId = (
        props.getProperty(isDemoLead ? "DEMO_TELEGRAM_CHAT_ID" : "TELEGRAM_CHAT_ID") || ""
      ).trim();
      if (botToken && chatId) {
        const demoMatch = summary.match(/^\[DEMO:\s*([^\]]+)\]/i);
        const demoClientLabel = demoMatch ? demoMatch[1].trim() : "Client Demo";
        const tgHeader = isDemoLead
          ? "<b>🧪 Demo Lead — " + escapeHtml_(demoClientLabel) + "</b>"
          : "<b>🚀 New Agency Lead — noelayala.dev</b>";

        const telHref = buildTelHref_(phone);
        const contactLines = ["👤 <b>" + escapeHtml_(name || "N/A") + "</b>"];
        if (phone) {
          contactLines.push(
            telHref
              ? '📞 <a href="' + escapeHtml_(telHref) + '">' + escapeHtml_(phone) + "</a>"
              : "📞 " + escapeHtml_(phone)
          );
        }
        if (email) {
          contactLines.push('✉️ <a href="mailto:' + escapeHtml_(email) + '">' + escapeHtml_(email) + "</a>");
        }

        const cleanSummary = summary.replace(/^\[DEMO:[^\]]*\]\s*/i, "").trim();
        const summaryBullets = cleanSummary
          .split(/\r?\n|\s*\|\s*/)
          .map(function (s) { return s.replace(/^[\s•\-]+/, "").trim(); })
          .filter(function (s) { return s && !/^---\s*Itemized/i.test(s) && !/^Grand Total:/i.test(s); })
          .slice(0, 5);

        let scopeFlag = "";
        const flagMatch = aiNotes.match(/AI (?:Scope|Market)[^:]*:\s*([^|]+)/i);
        if (flagMatch) {
          const candidate = flagMatch[1].trim();
          if (candidate && !/^No (?:contradictions|compliance|prep|market)/i.test(candidate)) {
            scopeFlag = candidate.length > 140 ? candidate.slice(0, 137) + "..." : candidate;
          }
        }

        const tgLines = [
          tgHeader,
          "",
          contactLines.join("\n"),
          "",
          "📍 <b>Location:</b> " + escapeHtml_(zip || "N/A"),
          "🕒 <b>Window:</b> " + escapeHtml_(preferredWindow || "Flexible"),
          "",
          "💰 <b>Grand Total:</b> " + escapeHtml_(grandTotal || "N/A"),
        ];
        if (estimateRange && estimateRange !== grandTotal) {
          tgLines.push("📊 <b>Estimate:</b> " + escapeHtml_(estimateRange));
        }
        if (summaryBullets.length) {
          tgLines.push("");
          summaryBullets.forEach(function (b) {
            tgLines.push("• " + escapeHtml_(b));
          });
        }
        if (scopeFlag) {
          tgLines.push("");
          tgLines.push("⚠️ <b>Scope Flag:</b> " + escapeHtml_(scopeFlag));
        }
        if (driveFolderUrl) {
          tgLines.push('📁 <a href="' + escapeHtml_(driveFolderUrl) + '">Lead Photo Folder in Drive</a>');
        }
        tgLines.push("");
        tgLines.push("<i>Sheet Row #" + appendedRow + " • Full AI trace in Col J</i>");

        const fullHtmlText = tgLines.join("\n");
        const inlineRows = [];
        const mapDest = pinnedCoords || mapsQuery || zip;
        if (mapDest && mapDest !== "N/A") {
          inlineRows.push([{
            text: "📍 Open Client Location in Google Maps",
            url: "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(mapDest),
          }]);
        }
        if (driveFolderUrl) {
          inlineRows.push([{
            text: "📁 Open Lead Folder in Drive",
            url: driveFolderUrl,
          }]);
        }

        if (photoBlobs.length >= 2) {
          // Send multi-angle album via sendMediaGroup, then follow with HTML lead card + inline buttons
          const mediaArr = [];
          const mgPayload = { chat_id: chatId };
          for (let m = 0; m < photoBlobs.length; m++) {
            const key = "photo" + m;
            mgPayload[key] = photoBlobs[m];
            const entry = { type: "photo", media: "attach://" + key };
            if (m === 0) entry.caption = "📸 " + (name || "Client") + " — " + photoBlobs.length + " angles (" + (grandTotal || "Estimate") + ")";
            mediaArr.push(entry);
          }
          mgPayload.media = JSON.stringify(mediaArr);
          UrlFetchApp.fetch("https://api.telegram.org/bot" + encodeURIComponent(botToken) + "/sendMediaGroup", {
            method: "post",
            payload: mgPayload,
            muteHttpExceptions: true,
          });
          // Send full HTML card + inline buttons right after the album
          const tgBody = {
            chat_id: chatId,
            text: fullHtmlText,
            parse_mode: "HTML",
            disable_web_page_preview: true,
          };
          if (inlineRows.length) tgBody.reply_markup = { inline_keyboard: inlineRows };
          const tgResp = UrlFetchApp.fetch("https://api.telegram.org/bot" + encodeURIComponent(botToken) + "/sendMessage", {
            method: "post",
            contentType: "application/json",
            payload: JSON.stringify(tgBody),
            muteHttpExceptions: true,
          });
          telegramSent = tgResp.getResponseCode() >= 200 && tgResp.getResponseCode() < 300;
        } else if (photoBlobs.length === 1) {
          let caption = fullHtmlText;
          if (caption.length > 1000) {
            caption = caption.slice(0, 960).replace(/<[^>]*$/, "") + "\n…<i>(full details in Drive/Sheet)</i>";
          }
          const photoPayload = {
            chat_id: chatId,
            photo: photoBlobs[0],
            caption: caption,
            parse_mode: "HTML",
          };
          if (inlineRows.length) {
            photoPayload.reply_markup = JSON.stringify({ inline_keyboard: inlineRows });
          }
          const tgPhotoUrl = "https://api.telegram.org/bot" + encodeURIComponent(botToken) + "/sendPhoto";
          const tgPhotoResp = UrlFetchApp.fetch(tgPhotoUrl, {
            method: "post",
            payload: photoPayload,
            muteHttpExceptions: true,
          });
          telegramSent = tgPhotoResp.getResponseCode() >= 200 && tgPhotoResp.getResponseCode() < 300;
        }

        if (!telegramSent) {
          const tgBody = {
            chat_id: chatId,
            text: fullHtmlText,
            parse_mode: "HTML",
            disable_web_page_preview: true,
          };
          if (inlineRows.length) {
            tgBody.reply_markup = { inline_keyboard: inlineRows };
          }
          const tgUrl = "https://api.telegram.org/bot" + encodeURIComponent(botToken) + "/sendMessage";
          const tgResp = UrlFetchApp.fetch(tgUrl, {
            method: "post",
            contentType: "application/json",
            payload: JSON.stringify(tgBody),
            muteHttpExceptions: true,
          });
          telegramSent = tgResp.getResponseCode() >= 200 && tgResp.getResponseCode() < 300;
        }
      }
    } catch (tgErr) {
      Logger.log("Telegram ping skipped/failed: " + tgErr);
    }

    return jsonResponse({
      ok: true,
      targetSheet: targetSheetName,
      row: appendedRow,
      driveFolderUrl: driveFolderUrl,
      driveWarning: driveWarning,
      emailSent: emailSent,
      telegramSent: telegramSent,
    });
  } catch (err) {
    return jsonResponse({ ok: false, error: String(err && err.message ? err.message : err) });
  }
}

function authorizeDriveScope() {
  const root = DriveApp.getRootFolder();
  Logger.log("Drive scope authorized cleanly for root: " + root.getName());
}

function getOrCreateNestedFolder_(pathSegments) {
  let current = DriveApp.getRootFolder();
  for (let i = 0; i < pathSegments.length; i++) {
    const seg = String(pathSegments[i] || "").trim();
    if (!seg) continue;
    const exactIt = current.getFoldersByName(seg);
    if (exactIt.hasNext()) {
      current = exactIt.next();
      continue;
    }
    // Case-insensitive fallback scan before creating a new folder
    let matched = null;
    const targetLower = seg.toLowerCase();
    const allIt = current.getFolders();
    while (allIt.hasNext()) {
      const f = allIt.next();
      if (String(f.getName() || "").trim().toLowerCase() === targetLower) {
        matched = f;
        break;
      }
    }
    current = matched || current.createFolder(seg);
  }
  return current;
}

function escapeFormula_(value) {
  const s = String(value || "");
  if (s.startsWith("+") || s.startsWith("=")) {
    return "'" + s;
  }
  return s;
}

function splitPipeList_(raw) {
  if (!raw) return [];
  return String(raw)
    .split("|")
    .map(function (item) {
      return item.trim();
    })
    .filter(Boolean);
}

function buildTelHref_(phone) {
  const cleaned = String(phone || "").replace(/[^+\d]/g, "");
  return "tel:" + cleaned;
}

function escapeHtml_(str) {
  return String(str || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function formatAiNotesForEmail_(rawNotes) {
  const text = String(rawNotes || "").trim();
  if (!text) return { html: "N/A", plain: "N/A" };
  if (text.indexOf("||") === -1 && text.indexOf("|") === -1) {
    return {
      html: escapeHtml_(text).replace(/\r?\n/g, "<br>"),
      plain: text,
    };
  }

  function formatInlineBold_(str) {
    return escapeHtml_(str).replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
  }

  const sections = text
    .split("||")
    .map(function (s) { return s.trim(); })
    .filter(function (s) {
      if (!s) return false;
      return !/^(Package|Grand Total|Itemized)\s*:/i.test(s);
    });

  if (!sections.length) {
    return { html: escapeHtml_(text).replace(/\r?\n/g, "<br>"), plain: text };
  }

  const htmlParts = [];
  const plainParts = [];

  for (let i = 0; i < sections.length; i++) {
    const sec = sections[i];
    const m = sec.match(/^([^:]{1,80}):\s*([\s\S]*)$/);
    const label = m ? m[1].trim() : "";
    const body = m ? m[2].trim() : sec;
    const items = body
      .split("|")
      .map(function (it) { return it.trim(); })
      .filter(Boolean);

    const isScopeCatcher = /scope\s*(&|and)?\s*(compliance|prep|market|goal)?\s*(catcher|check)/i.test(label);
    const hasScopeWarning =
      isScopeCatcher &&
      items.length > 0 &&
      !/^no\s+(contradictions|compliance\s+issues|prep\s+flags|market\s+conflicts)\s+flagged/i.test(items[0]);

    const boxStyle = hasScopeWarning
      ? "background:#fffbeb;border:1px solid #f59e0b;border-left:4px solid #d97706;border-radius:6px;padding:8px 10px;margin:8px 0;"
      : "margin:0 0 8px 0;";
    const headingStyle = hasScopeWarning
      ? "font-weight:700;color:#92400e;font-size:13px;margin-bottom:3px;"
      : "font-weight:700;color:#0f172a;font-size:13px;margin-bottom:2px;";

    let secHtml = '<div style="' + boxStyle + '">';
    if (label) {
      secHtml += '<div style="' + headingStyle + '">' + escapeHtml_(label) + "</div>";
    }
    if (items.length > 1) {
      secHtml += '<ul style="margin:3px 0 0 18px;padding:0;">';
      for (let j = 0; j < items.length; j++) {
        secHtml += '<li style="margin:2px 0;font-size:13px;color:#334155;">' + formatInlineBold_(items[j]) + "</li>";
      }
      secHtml += "</ul>";
    } else if (items.length === 1) {
      secHtml += '<div style="font-size:13px;color:#334155;">' + formatInlineBold_(items[0]) + "</div>";
    }
    secHtml += "</div>";
    htmlParts.push(secHtml);

    if (label) {
      if (items.length > 1) {
        plainParts.push(label + ":\n" + items.map(function (it) { return "  - " + it; }).join("\n"));
      } else {
        plainParts.push(label + ": " + (items[0] || ""));
      }
    } else {
      plainParts.push(items.length > 1 ? items.map(function (it) { return "  - " + it; }).join("\n") : body);
    }
  }

  return {
    html: htmlParts.join(""),
    plain: plainParts.join("\n\n"),
  };
}

function rowHtml_(label, valueHtml) {
  return (
    '<tr><td style="padding:6px 10px;border:1px solid #e5e7eb;font-weight:600;background:#f8fafc;width:160px;">' +
    label +
    '</td><td style="padding:6px 10px;border:1px solid #e5e7eb;">' +
    valueHtml +
    "</td></tr>"
  );
}

function jsonResponse(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(
    ContentService.MimeType.JSON
  );
}
