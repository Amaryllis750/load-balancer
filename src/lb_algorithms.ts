export const roundRobin = (serverData: Record<string, number>) => {
    let minKey = Object.keys(serverData)[0];
    let minValue = serverData[minKey];

    for (const key of Object.keys(serverData)) {
        if (serverData[key] < minValue) {
            minValue = serverData[key];
            minKey = key;
        }
    }

    serverData[minKey] += 1;
    return minKey;
}