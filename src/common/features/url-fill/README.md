# URL Fill

### Profiles

- Prefill send cash
    - | paramater          | type             |
      | ------------------ | ---------------- |
      | send-money         | number           |
      | send-money-message | string; optional |
    - Example: https://www.torn.com/profiles.php?XID=2114440&send-money=1000000&send-money-message=TT%20donation

### Properties

- Prefill the property vault, on the vault tab
    - | parameter | type             |
      | --------- | ---------------- |
      | deposit   | amount; optional |
      | withdraw  | amount; optional |
    - An amount is a plain number (`90000000`), a number with a `k`, `m` or `b` suffix (`900m`, `1.5b`), or `all`/`max` for as much as fits.
    - A deposit is capped to the cash you have on hand and the room left in your vault, a withdrawal to what the vault holds.
    - Example: https://www.torn.com/properties.php?deposit=all#/p=options&tab=vault&deposit=900m
