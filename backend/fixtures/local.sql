-- Local onboarding fixture, anonymized from public site 182.
-- Kept: id 182, city MAPLE RIDGE, province, region SLMAIN, status NA, risk UNC, class UNR, created date.
-- Replaced: common name, street, people, file numbers, coordinates.
-- Review this file before committing it.

INSERT INTO sites.bce_region_cd (code, description)
VALUES ('SLMAIN', 'SURREY, LOWER MAINLAND');

INSERT INTO sites.site_status_cd (code, description)
VALUES ('NA', 'NOT ASSIGNED');

INSERT INTO sites.site_risk_cd (code, description)
VALUES ('UNC', 'Unclassified');

INSERT INTO sites.classification_cd (code, description)
VALUES ('UNR', 'UNRANKED');

INSERT INTO sites.sites (
  id, bcer_code, sst_code, common_name, addr_type, addr_line_1, city, prov_state,
  class_code, who_created, when_created, sr_status, latlong_reliability_flag,
  site_risk_code, sr_action
) VALUES (
  182, 'SLMAIN', 'NA', 'Example Industrial Site', 'CIVIC', '100 Local Road', 'MAPLE RIDGE', 'BC',
  'UNR', 'fixture', TIMESTAMP '1995-03-21 00:00:00', 'Y', 'UNKNOWN',
  'UNC', 'public'
);
