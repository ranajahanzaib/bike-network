# Official Data Sources & Ingestion

## 1. NYC Citi Bike Historical Trip Data

- **Official S3 Archive**: `https://s3.amazonaws.com/tripdata/index.html`
- **Data Sharing Policy**: `https://citibikenyc.com/data-sharing-policy`
- **NYC Open Data**: `https://data.cityofnewyork.us/dataset/Citi-Bike-System-Data/vsnr-94wk`

### Archive Structure

Monthly archives are packaged as zip files (`YYYYMM-citibike-tripdata.csv.zip`).
Each archive contains one or more CSV files containing raw trip observations.

## 2. Real-Time GBFS Feeds

- **Auto-Discovery URL**: `https://gbfs.citibikenyc.com/gbfs/gbfs.json`
- **Endpoints**:
  - `station_information.json`: Station names, coordinates, capacity.
  - `station_status.json`: Real-time bikes available, docks available, operational state.
