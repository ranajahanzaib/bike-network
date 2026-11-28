# Data Dictionary & Canonical Schema

## Canonical Entities

### `trips`

| Column             | Type      | Description                                       |
| ------------------ | --------- | ------------------------------------------------- |
| `ride_id`          | VARCHAR   | Unique trip identifier                            |
| `rideable_type`    | VARCHAR   | `classic_bike`, `electric_bike`, or `docked_bike` |
| `started_at`       | TIMESTAMP | Departure timestamp (UTC/America_New_York)        |
| `ended_at`         | TIMESTAMP | Arrival timestamp (UTC/America_New_York)          |
| `start_station_id` | VARCHAR   | Canonical departure station identifier            |
| `end_station_id`   | VARCHAR   | Canonical arrival station identifier              |
| `duration_seconds` | DOUBLE    | Trip duration in seconds                          |
| `is_round_trip`    | BOOLEAN   | `TRUE` if start_station_id == end_station_id      |
| `exclusion_reason` | VARCHAR   | `valid` or documented exclusion code              |

### `stations`

| Column         | Type    | Description                                              |
| -------------- | ------- | -------------------------------------------------------- |
| `station_id`   | VARCHAR | Canonical station primary key                            |
| `station_name` | VARCHAR | Standardized physical station label                      |
| `latitude`     | DOUBLE  | WGS 84 latitude                                          |
| `longitude`    | DOUBLE  | WGS 84 longitude                                         |
| `borough`      | VARCHAR | Borough (Manhattan, Brooklyn, Queens, Bronx, JC/Hoboken) |
| `capacity`     | INTEGER | Physical dock capacity                                   |
