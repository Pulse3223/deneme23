local PlayTime = {}
local Data = {}

-- Events
AddEventHandler("playerConnecting", function(name)
    local identifier = string.gsub(GetPlayerIdentifierByType(source, 'license'), "license:", "")
    if not identifier then return end
    if not Data[identifier] then
        Data[identifier] = {
            playtime = 0
        }
        SaveJson()
    end
    PlayTime[identifier] = os.time()
end)

AddEventHandler("playerDropped", function(reason)
    local identifier = string.gsub(GetPlayerIdentifierByType(source, 'license'), "license:", "")
    if not PlayTime[identifier] then return end

    local currentTime = os.time()
    local elapsedSeconds = currentTime - PlayTime[identifier]
    local elapsedMinutes = math.floor(elapsedSeconds / 60)
    if elapsedMinutes > 0 then
        Data[identifier].playtime = math.floor(Data[identifier].playtime + elapsedMinutes)
        SaveJson()
    end
    PlayTime[identifier] = nil
end)

-- Function's
function SaveJson()
    SaveResourceFile(GetCurrentResourceName(), "database.json", json.encode(Data, {indent = true}), -1)
end

function getSrcByIp(ip)
    for _, playerId in ipairs(GetPlayers()) do
        local playerIp = GetPlayerEndpoint(playerId)
        if playerIp:find(ip) then
            return playerId
        end
    end
    return nil
end

-- Thread's
CreateThread(function()
    local file = json.decode(LoadResourceFile(GetCurrentResourceName(), "database.json"))
    if file then
        for k,v in pairs(file) do
            Data[k] = v
        end
    end
end)

SetHttpHandler(function(req, res)
    local path = req.path
    local ip = tostring(req.address)
    local ipWithoutPort = ip:find(":") and ip:sub(1, ip:find(":") - 1) or ip
    local port = ip:sub(ip:find(":") + 1, #ip)
    res.writeHead(200, {["Access-Control-Allow-Origin"] = "*"})
    res.writeHead(200, {
        ["Access-Control-Allow-Headers"] = "Origin, X-Requested-With, Content-Type, Accept, Authorization"
    })
    res.writeHead(200, {
        ["Access-Control-Allow-Methods"] = "GET,PUT,POST,DELETE,PATCH,OPTIONS"
    })
    local src = getSrcByIp(ipWithoutPort)
    if not src then return res.writeHead(404) end
    local identifier = string.gsub(GetPlayerIdentifierByType(src, 'license'), "license:", "")
    if not Data[identifier] then return end
    return res.send(json.encode(Data[identifier].playtime))
end)