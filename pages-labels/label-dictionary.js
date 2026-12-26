window.SIRKIN_LABEL_DICTIONARY={
  "schema_version": 1,
  "label_rules_version": "1.0-2026-12-26",
  "permit_version": 13,
  "permit_guid": "012BA73A-654C-42A1-A722-0F9DE2D0F105",
  "analysis_model": "1.0.0-2026-12-24",
  "tone": {
    "success": "יתרון לפי המודל",
    "warning": "תשומת לב",
    "danger": "מגבלה משמעותית / פער לבדיקה",
    "info": "מידע תכנוני",
    "neutral": "לא אומת / לא סווג"
  },
  "thresholds": {
    "winter_sun_low_lt_hours": 2,
    "winter_sun_high_ge_hours": 5,
    "summer_pm_high_ge_hours": 4,
    "summer_pm_medium_ge_hours": 2,
    "view_high_ge_fraction": 0.8,
    "area_gap_gt_sqm": 2,
    "balcony_gap_gt_sqm": 3
  },
  "rules": [
    {
      "id": "air",
      "source": "unit.environment.air_count,facades; facade.recess",
      "scope": "unit",
      "rule": "1 warning; 2–3 success, geometry only"
    },
    {
      "id": "enclosure",
      "source": "unit.facade.class,reason",
      "scope": "unit",
      "rule": "confined/limited warning; open success; same air count not necessarily same opening"
    },
    {
      "id": "front",
      "source": "unit.facade.front,primary_front,primary_dest; environment.facade",
      "scope": "unit",
      "rule": "outer/inner/mixed info; distinguish primary from overall"
    },
    {
      "id": "view",
      "source": "unit.environment.view_blocked_rays,view_rays,view_building,view_m",
      "scope": "unit",
      "rule": "0 success; 0<x<0.8 warning; >=0.8 danger; not guaranteed view"
    },
    {
      "id": "privacy",
      "source": "unit.environment.view & unit.facade.privacy/common",
      "scope": "unit",
      "rule": "current floor blocked only; explicit adjacent balcony/partition caution; otherwise no inference of privacy"
    },
    {
      "id": "winter",
      "source": "unit.environment.winter_open/winter_clock",
      "scope": "unit",
      "rule": "<2 danger; 2–<5 warning; >=5 success; direct potential at living opening"
    },
    {
      "id": "summer",
      "source": "unit.environment.summer_pm/summer_clock",
      "scope": "unit",
      "rule": ">=4 warning; 2–<4 info; <2 info; not interior temperature"
    },
    {
      "id": "cover",
      "source": "unit.environment.cover_code/detail",
      "scope": "unit",
      "rule": "repeat/upper_slab info (reasonable vertical cover); roof/upper_open/step warning; others neutral; not waterproofing"
    },
    {
      "id": "wind",
      "source": "unit.environment.wind_summer/winter",
      "scope": "unit",
      "rule": "warning when either exposed; otherwise info; no actual speed"
    },
    {
      "id": "waste",
      "source": "WASTE_EXPOSURE_V13 and wasteExposureFor",
      "scope": "unit",
      "rule": "high danger; medium/watch warning; review/neutral neutral; preserve original panel/interpretation"
    },
    {
      "id": "area",
      "source": "unit.delta_area, measured_area, area",
      "scope": "unit",
      "rule": "abs(delta)>2 warning; missing neutral; based on corrected comparison"
    },
    {
      "id": "balcony_gap",
      "source": "unit.delta_balcony, measured_balcony, balcony",
      "scope": "unit",
      "rule": "abs(delta)>3 warning; missing neutral"
    },
    {
      "id": "market",
      "source": "unit.market_mismatch,market,market_plan",
      "scope": "unit",
      "rule": "mismatch danger; no inference of eligibility"
    },
    {
      "id": "rooms",
      "source": "active dataset rooms vs unit.rooms",
      "scope": "unit+dataset",
      "rule": "different warning; rank remains corrected"
    },
    {
      "id": "balcony_shape",
      "source": "type.analysis.balcony",
      "scope": "type",
      "rule": "explicit curated labels by building-type, representative only"
    },
    {
      "id": "interior",
      "source": "type.analysis living/rooms/kitchen/circulation/storage/flex/checks",
      "scope": "type",
      "rule": "explicit curated finding; no new dimension or quantitative score; full existing text remains"
    },
    {
      "id": "rank",
      "source": "unit.score/rank_rooms/physical_score_100",
      "scope": "unit",
      "rule": "fixed corrected model; free physical only"
    },
    {
      "id": "unverified",
      "source": "facade.core and future / no verified performance data",
      "scope": "unit",
      "rule": "noise, actual rain/wind, elevator/service adjacency not independently verified, no label of quiet or guaranteed view"
    }
  ],
  "types": {
    "A-A": {
      "balcony": {
        "label": "חצר / ריצוף לבדיקה",
        "tone": "info",
        "fields": [
          "balcony"
        ],
        "evidence": {
          "balcony": "משטח מרוצף לצד הסלון וחצר פרטית מסומנת; לא להוסיף את החצר לשטח המרפסת."
        },
        "report_page": 3
      },
      "interior": {
        "label": "מסדרון קצר יחסית",
        "tone": "success",
        "fields": [
          "circulation"
        ],
        "evidence": {
          "circulation": "מסדרון חדרים קצר יחסית, כניסה ישר לחלל הציבורי."
        },
        "report_page": 3
      }
    },
    "A-B": {
      "balcony": {
        "label": "חצר / ריצוף לבדיקה",
        "tone": "info",
        "fields": [
          "balcony"
        ],
        "evidence": {
          "balcony": "חצר פרטית מעוגלת ומשטח ישיבה בצד ימין."
        },
        "report_page": 4
      },
      "interior": {
        "label": "מעבר ארוך",
        "tone": "warning",
        "fields": [
          "circulation"
        ],
        "evidence": {
          "circulation": "כניסה ליד מטבח, מעבר ארוך המחבר את החדרים."
        },
        "report_page": 4
      }
    },
    "A-C": {
      "balcony": {
        "label": "מרפסת צרה",
        "tone": "warning",
        "fields": [
          "balcony"
        ],
        "evidence": {
          "balcony": "מרפסת ארוכה וצרה מימין; חצר פרטית קטנה מסומנת מעליה."
        },
        "report_page": 5
      },
      "interior": {
        "label": "ריהוט קומפקטי",
        "tone": "warning",
        "fields": [
          "living",
          "flex"
        ],
        "evidence": {
          "living": "סלון עם קיר TV בגב הממ״ד, ספה בתחתית; עומק מסומן 3.55 מ׳; פינת אוכל ליד הכניסה.",
          "flex": "חלל ציבורי קומפקטי; סידור אחר של שולחן משנה נתיב מעבר."
        },
        "report_page": 5
      }
    },
    "A-D": {
      "balcony": {
        "label": "חצר / ריצוף לבדיקה",
        "tone": "info",
        "fields": [
          "balcony"
        ],
        "evidence": {
          "balcony": "משטח מרוצף מימין וחצר פרטית בחלק התחתון."
        },
        "report_page": 6
      },
      "interior": {
        "label": "קיר TV קצר",
        "tone": "warning",
        "fields": [
          "living"
        ],
        "evidence": {
          "living": "סלון 4.20 מ׳ לעומק, TV על קיר פנימי קצר מול ספה; לבדוק רוחב קיר ומעבר."
        },
        "report_page": 6
      }
    },
    "A-E": {
      "balcony": {
        "label": "מרפסת צדית וחצר",
        "tone": "info",
        "fields": [
          "balcony"
        ],
        "evidence": {
          "balcony": "חצר בחזית תחתונה ומרפסת צדית 3.35×3.80."
        },
        "report_page": 7
      },
      "interior": {
        "label": "מעבר ליד שולחן",
        "tone": "warning",
        "fields": [
          "circulation"
        ],
        "evidence": {
          "circulation": "כניסה בצד המטבח, מעבר לצד שינה עובר סמוך לשולחן."
        },
        "report_page": 7
      }
    },
    "A-F": {
      "balcony": {
        "label": "מרפסת צרה",
        "tone": "warning",
        "fields": [
          "balcony"
        ],
        "evidence": {
          "balcony": "מרפסת אורכית משמאל, צרה; בדיקת שטח חוץ נלווה."
        },
        "report_page": 8
      },
      "interior": {
        "label": "מיקום TV מוגבל",
        "tone": "warning",
        "fields": [
          "living",
          "flex"
        ],
        "evidence": {
          "living": "סלון 4.05 מ׳ לעומק, TV על קיר קצר ליד חדר שירות, ספה מולו; ספה נוספת סמוך לפתיחה.",
          "flex": "אפשר לשנות פינת אוכל, TV מוגבל לקיר המוצג."
        },
        "report_page": 8
      }
    },
    "A-G": {
      "balcony": {
        "label": "מרפסת מלבנית",
        "tone": "info",
        "fields": [
          "balcony"
        ],
        "evidence": {
          "balcony": "מרפסת 3.10×4.25 בקומות 2–7; בקומות 27–28 מופיע 3.10×4.35; פרגולה בקומה 28."
        },
        "report_page": 9
      },
      "interior": {
        "label": "גמישות ריהוט",
        "tone": "success",
        "fields": [
          "flex"
        ],
        "evidence": {
          "flex": "ריהוט ציבורי גמיש יחסית; יש לשמור גישה למרפסת."
        },
        "report_page": 9
      }
    },
    "A-H": {
      "balcony": {
        "label": "מרפסת ריבועית יחסית",
        "tone": "success",
        "fields": [
          "balcony"
        ],
        "evidence": {
          "balcony": "מרפסת ריבועית יחסית בצד ימין; מאפשרת שולחן ולא רק ישיבה בטור."
        },
        "report_page": 10
      },
      "interior": {
        "label": "מעבר ליד פינת אוכל",
        "tone": "warning",
        "fields": [
          "flex"
        ],
        "evidence": {
          "flex": "קיר TV שימושי, אבל ריהוט האוכל עשוי לצמצם מעבר."
        },
        "report_page": 10
      }
    },
    "A-I": {
      "balcony": {
        "label": "מרפסת אורכית",
        "tone": "warning",
        "fields": [
          "balcony"
        ],
        "evidence": {
          "balcony": "מרפסת אורכית בצד ימין; יש לבדוק רוחב שימושי לצד מעקה."
        },
        "report_page": 11
      },
      "interior": {
        "label": "ריהוט קומפקטי",
        "tone": "warning",
        "fields": [
          "flex"
        ],
        "evidence": {
          "flex": "ריהוט קומפקטי; אפשרות שולחן מתקפל."
        },
        "report_page": 11
      }
    },
    "A-J": {
      "balcony": {
        "label": "מרפסת ביחס צלעות נוח",
        "tone": "success",
        "fields": [
          "balcony"
        ],
        "evidence": {
          "balcony": "מרפסת 3.40×3.75 מ׳, מימין; יחס צלעות שימושי."
        },
        "report_page": 12
      },
      "interior": {
        "label": "הפרדת אוכל ו-TV",
        "tone": "success",
        "fields": [
          "flex"
        ],
        "evidence": {
          "flex": "פיצול טוב בין פינת אוכל ומתחם TV."
        },
        "report_page": 12
      }
    },
    "A-K": {
      "balcony": {
        "label": "מרפסת מלבנית",
        "tone": "info",
        "fields": [
          "balcony"
        ],
        "evidence": {
          "balcony": "מרפסת 3.35×3.80 מ׳, שמאל."
        },
        "report_page": 13
      },
      "interior": {
        "label": "קיר TV קצר",
        "tone": "warning",
        "fields": [
          "flex"
        ],
        "evidence": {
          "flex": "קיר TV קצר אך ברור, פינת האוכל נפרדת יחסית."
        },
        "report_page": 13
      }
    },
    "A-L": {
      "balcony": {
        "label": "מרפסת צרה",
        "tone": "warning",
        "fields": [
          "balcony"
        ],
        "evidence": {
          "balcony": "מרפסת אורכית צרה משמאל; לבדוק התאמת שולחן."
        },
        "report_page": 14
      },
      "interior": {
        "label": "אפשרויות TV מוגבלות",
        "tone": "warning",
        "fields": [
          "flex",
          "living"
        ],
        "evidence": {
          "flex": "שולחן קומפקטי משפר מעבר; אפשרויות TV מוגבלות.",
          "living": "סלון עומק 4.05, קיר TV פנימי קצר בתחתית; ספה מולו ועוד ישיבה ליד פתח החוץ."
        },
        "report_page": 14
      }
    },
    "A-M": {
      "balcony": {
        "label": "מרפסת צרה",
        "tone": "warning",
        "fields": [
          "balcony"
        ],
        "evidence": {
          "balcony": "מרפסת 1.775×6.55 מ׳ לפי סימון; ארוכה וצרה."
        },
        "report_page": 15
      },
      "interior": {
        "label": "מסדרון קצר",
        "tone": "success",
        "fields": [
          "circulation"
        ],
        "evidence": {
          "circulation": "מסדרון קצר, כניסה ישירות לחלל הציבורי."
        },
        "report_page": 15
      }
    },
    "A-N": {
      "balcony": {
        "label": "עומק מרפסת מוגבל",
        "tone": "warning",
        "fields": [
          "balcony"
        ],
        "evidence": {
          "balcony": "מרפסת 2.15×4.60 מ׳ לפי סימון פנימי; עומק מוגבל לשולחן גדול."
        },
        "report_page": 16
      },
      "interior": {
        "label": "חלל ציבורי גמיש",
        "tone": "success",
        "fields": [
          "flex"
        ],
        "evidence": {
          "flex": "שטח ציבורי גמיש; חדר רביעי יכול לשמש עבודה."
        },
        "report_page": 16
      }
    },
    "A-O": {
      "balcony": {
        "label": "מרפסת רחבה; שיוך לבדיקה",
        "tone": "info",
        "fields": [
          "balcony"
        ],
        "evidence": {
          "balcony": "מרפסת תחתונה רחבה ובזרוע השמאלית מסומן שטח מוצל; להבחין בין חוץ ומצללה."
        },
        "report_page": 17
      },
      "interior": {
        "label": "מסדרון ארוך",
        "tone": "warning",
        "fields": [
          "circulation"
        ],
        "evidence": {
          "circulation": "מסדרון ארוך בצד הליבה; רחצות מפוזרות, חדרים מופרדים."
        },
        "report_page": 17
      }
    },
    "A-P": {
      "balcony": {
        "label": "עומק 2.15 מ׳ לפי טיפוס",
        "tone": "info",
        "fields": [
          "balcony"
        ],
        "evidence": {
          "balcony": "מרפסת צדית 2.15×4.60 מ׳; קומה 17 ומעליה פריסת חוץ נבדלת מעט."
        },
        "report_page": 18
      },
      "interior": {
        "label": "חלל ציבורי גמיש",
        "tone": "success",
        "fields": [
          "flex"
        ],
        "evidence": {
          "flex": "חדר נוסף למשרד, סלון מרווח; קיר TV פנימי."
        },
        "report_page": 18
      }
    },
    "A-Q": {
      "balcony": {
        "label": "מרפסת בצורת ר׳",
        "tone": "info",
        "fields": [
          "balcony"
        ],
        "evidence": {
          "balcony": "מרפסת ר בצד תחתון, זרוע נוספת 3.05 מ׳ ברוחב; גדולה מ-R."
        },
        "report_page": 19
      },
      "interior": {
        "label": "מסדרון ארוך",
        "tone": "warning",
        "fields": [
          "circulation"
        ],
        "evidence": {
          "circulation": "מסדרון ארוך לצד הליבה, חדרי שינה לאורך חזית שמאל."
        },
        "report_page": 19
      }
    },
    "A-R": {
      "balcony": {
        "label": "מרפסת מלבנית",
        "tone": "info",
        "fields": [
          "balcony"
        ],
        "evidence": {
          "balcony": "מרפסת תחתונה 5.35 מ׳ לאורך; צורת מלבן לעומת Q; מתחתיה מרפסות בקומה נמוכה."
        },
        "report_page": 20
      },
      "interior": {
        "label": "מעבר ארוך ליד גרעין",
        "tone": "warning",
        "fields": [
          "circulation"
        ],
        "evidence": {
          "circulation": "מסדרון ארוך יחסית בצמוד לגרעין המעליות; חדרים לאורך צד שמאל."
        },
        "report_page": 20
      }
    },
    "A-S": {
      "balcony": {
        "label": "מרפסת ר׳ / שיוך לבדיקה",
        "tone": "info",
        "fields": [
          "balcony"
        ],
        "evidence": {
          "balcony": "מרפסת ר רחבה מאוד עם זרוע צדית ומצללה; פער שטח מהותי מול האקסל."
        },
        "report_page": 21
      },
      "interior": {
        "label": "גמישות אזורי ישיבה",
        "tone": "success",
        "fields": [
          "flex"
        ],
        "evidence": {
          "flex": "אפשרויות ריבוי אזורי ישיבה וחוץ; למגורים משפחתיים."
        },
        "report_page": 21
      }
    },
    "A-T": {
      "balcony": {
        "label": "מרפסת מלבנית",
        "tone": "info",
        "fields": [
          "balcony"
        ],
        "evidence": {
          "balcony": "מרפסת מלבנית בתחתית; בצד ימין שטח מסומן כפרגולה קומה 27/26 ולא מרפסת דירה זו."
        },
        "report_page": 22
      },
      "interior": {
        "label": "מסדרון לאורך הליבה",
        "tone": "warning",
        "fields": [
          "circulation",
          "flex"
        ],
        "evidence": {
          "circulation": "מסדרון אורכי לחדרים לצד הליבה.",
          "flex": "אפשרויות סידור סלון/אוכל טובות; מגבלה: מסדרון."
        },
        "report_page": 22
      }
    },
    "A-U": {
      "balcony": {
        "label": "מרפסת גג / שיוך לבדיקה",
        "tone": "info",
        "fields": [
          "balcony"
        ],
        "evidence": {
          "balcony": "מרפסת גג גדולה עליונה, משטח נוסף תחתון ושטחי הצללה מסומנים; לבדוק שיוך."
        },
        "report_page": 23
      },
      "interior": {
        "label": "פינת משפחה נפרדת",
        "tone": "success",
        "fields": [
          "living",
          "flex"
        ],
        "evidence": {
          "living": "סלון/אוכל פתוחים למרפסת גג עליונה; TV בקיר פנימי ליד הסלון; פינת משפחה נפרדת מסומנת.",
          "flex": "הפרדה בין יחידת הורים, ילדים וחלל אירוח; פינת משפחה."
        },
        "report_page": 23
      }
    },
    "A-V": {
      "balcony": {
        "label": "מרפסות גג / שיוך לבדיקה",
        "tone": "info",
        "fields": [
          "balcony"
        ],
        "evidence": {
          "balcony": "מרפסת גג עליונה גדולה, תחתונה אורכית; שטחי מצללות נפרדים, פער מול אקסל דורש אימות."
        },
        "report_page": 24
      },
      "interior": {
        "label": "מסדרון ארוך",
        "tone": "warning",
        "fields": [
          "circulation"
        ],
        "evidence": {
          "circulation": "מסדרון ארוך לאורך הגרעין, דלתות חדרים קרובות זו לזו."
        },
        "report_page": 24
      }
    },
    "B-A": {
      "balcony": {
        "label": "חצר / ריצוף לבדיקה",
        "tone": "info",
        "fields": [
          "balcony"
        ],
        "evidence": {
          "balcony": "בקומה 1 מסומנת חצר פרטית ורצועה מרוצפת לאורך החזית הימנית; קיימים גם שטחי חוץ בצפון. לא להניח שכל שטח הירוק הוא שטח מכר."
        },
        "report_page": 3
      },
      "interior": {
        "label": "מעבר ליד פתח חוץ",
        "tone": "warning",
        "fields": [
          "living"
        ],
        "evidence": {
          "living": "סלון ברוחב מסומן 5.55 מ׳, ספה מול קיר הטלוויזיה התחתון המשותף לדירה הסמוכה, ופתיחה לחצר בצד ימין. הזיגוג צדדי למסך, אך יש לשמור נתיב לפתח."
        },
        "report_page": 3
      }
    },
    "B-B": {
      "balcony": {
        "label": "חצר / ריצוף לבדיקה",
        "tone": "info",
        "fields": [
          "balcony"
        ],
        "evidence": {
          "balcony": "רצועת חוץ וחצר פרטית בצד מזרחי ובתחתית בקומת הקרקע המוגבהת; פתיחה ישירה מהסלון לרצועה. לבדוק מה מוצמד ומה שטח מעבר."
        },
        "report_page": 4
      },
      "interior": {
        "label": "אגף שינה מוגדר",
        "tone": "success",
        "fields": [
          "circulation"
        ],
        "evidence": {
          "circulation": "כניסה מהגרעין לכיוון הסלון; חדרי השינה מאוגדים בתחתית עם רחצה כללית וחדר שירות; רחצה קטנה ליד הממ״ד. המעבר הציבורי–פרטי מוגדר."
        },
        "report_page": 4
      }
    },
    "B-C": {
      "balcony": {
        "label": "חצר / ריצוף לבדיקה",
        "tone": "info",
        "fields": [
          "balcony"
        ],
        "evidence": {
          "balcony": "רצועת ריצוף/מרפסת וחצר פרטית בתחתית, צמודה לפתח הסלון, עם שטח חוץ נוסף מסומן בירוק. זכות שימוש ושטח מכר אינם מוכחים."
        },
        "report_page": 5
      },
      "interior": {
        "label": "מעבר ליד ספה",
        "tone": "warning",
        "fields": [
          "living"
        ],
        "evidence": {
          "living": "חלל ציבורי ברוחב מסומן 5.35 מ׳ ובאורך 6.15 מ׳; TV על הקיר השמאלי מול ספה, ספה נוספת סמוכה לפתיחת המרפסת התחתונה. יש לבדוק תנועה סביב הספה וזיגוג."
        },
        "report_page": 5
      }
    },
    "B-D": {
      "balcony": {
        "label": "מרפסת לשולחן בתנאי מעבר",
        "tone": "success",
        "fields": [
          "balcony"
        ],
        "evidence": {
          "balcony": "מרפסת שמש מלבנית כ־3.65×2.95 מ׳ בתחתית־שמאל, כניסה מהסלון; אפשר להעמיד שולחן תוך שמירת מעבר."
        },
        "report_page": 6
      },
      "interior": {
        "label": "מסדרון צר יחסית",
        "tone": "warning",
        "fields": [
          "circulation"
        ],
        "evidence": {
          "circulation": "כניסה משמאל לגרעין, סמוך לסלון; מעבר חדרים ימינה לחדרי שינה. שירותי אורחים וסביבת הרחצה ליד מעבר, מסדרון צר יחסית."
        },
        "report_page": 6
      }
    },
    "B-E": {
      "balcony": {
        "label": "חצר / ריצוף לבדיקה",
        "tone": "info",
        "fields": [
          "balcony"
        ],
        "evidence": {
          "balcony": "מרפסת/ריצוף וחצר פרטית בצד העליון, כניסה מהסלון. השטח הירוק רחב בצד שמאל; אין להניח שיוכו המשפטי ללא תוכנית מכר."
        },
        "report_page": 7
      },
      "interior": {
        "label": "סלון צר יחסית",
        "tone": "warning",
        "fields": [
          "living"
        ],
        "evidence": {
          "living": "סלון צר יחסית, 3.55 מ׳ רוחב ומידה אורכית 4.75 מ׳; TV בצד הימני מול ספה שמאלית, פתח מרפסת בחזית העליונה ופינת אוכל צמודה. ריהוט רחב עלול לצמצם מעבר."
        },
        "report_page": 7
      }
    },
    "B-F": {
      "balcony": {
        "label": "מרפסת לשולחן בתנאי מעבר",
        "tone": "success",
        "fields": [
          "balcony"
        ],
        "evidence": {
          "balcony": "מרפסת שמש מלבנית כ־2.93×3.90 מ׳ לפי המידות, נפתחת מהסלון לצד ימין. תכנון יעיל לאוכל/ישיבה; הרצועה הצפונית הסמוכה לחדרים אינה בהכרח חלק מהמרפסת."
        },
        "report_page": 8
      },
      "interior": {
        "label": "מעבר ליד פתח חוץ",
        "tone": "warning",
        "fields": [
          "living"
        ],
        "evidence": {
          "living": "סלון ברוחב מסומן 5.55 מ׳, ספה מול קיר הטלוויזיה התחתון המשותף לדירה הסמוכה, ופתיחה לחצר בצד ימין. הזיגוג צדדי למסך, אך יש לשמור נתיב לפתח."
        },
        "report_page": 8
      }
    },
    "B-G": {
      "balcony": {
        "label": "מרפסת לשולחן בתנאי מעבר",
        "tone": "success",
        "fields": [
          "balcony"
        ],
        "evidence": {
          "balcony": "מרפסת שמש בצד ימין, בקומת הטיפוס כ־2.93×3.90 מ׳, יוצאת מהסלון. זיגוג ליד הישיבה; אפשר שולחן תוך שמירת מעבר. מלבן חוץ בתחתית התכנית אינו בהכרח מוצמד."
        },
        "report_page": 9
      },
      "interior": {
        "label": "אגף שינה מוגדר",
        "tone": "success",
        "fields": [
          "circulation"
        ],
        "evidence": {
          "circulation": "כניסה מהגרעין לכיוון הסלון; חדרי השינה מאוגדים בתחתית עם רחצה כללית וחדר שירות; רחצה קטנה ליד הממ״ד. המעבר הציבורי–פרטי מוגדר."
        },
        "report_page": 9
      }
    },
    "B-H": {
      "balcony": {
        "label": "מרפסת רדודה",
        "tone": "warning",
        "fields": [
          "balcony"
        ],
        "evidence": {
          "balcony": "מרפסת דרומית ארוכה ורדודה, כ־5.45×1.95 מ׳ לפי המידות. כניסה מהסלון; עומק מוגבל לשולחן גדול, מומלץ לבחון ספסל/שולחן צר ולשמור מעבר."
        },
        "report_page": 10
      },
      "interior": {
        "label": "מעבר ליד ספה",
        "tone": "warning",
        "fields": [
          "living"
        ],
        "evidence": {
          "living": "חלל ציבורי כולל כ־5.35×6.15 מ׳. TV פנימי מול הספה במרחק צפייה משוער כ־3 מ׳; הספה המשנית סמוכה לפתח המרפסת."
        },
        "report_page": 10
      }
    },
    "B-I": {
      "balcony": {
        "label": "מרפסת לשולחן בתנאי מעבר",
        "tone": "success",
        "fields": [
          "balcony"
        ],
        "evidence": {
          "balcony": "מרפסת שמש מלבנית כ־3.65×2.95 מ׳ בתחתית־שמאל, כניסה מהסלון; אפשר להעמיד שולחן תוך שמירת מעבר."
        },
        "report_page": 11
      },
      "interior": {
        "label": "מסדרון צר יחסית",
        "tone": "warning",
        "fields": [
          "circulation"
        ],
        "evidence": {
          "circulation": "כניסה משמאל לגרעין, סמוך לסלון; מעבר חדרים ימינה לחדרי שינה. שירותי אורחים וסביבת הרחצה ליד מעבר, מסדרון צר יחסית."
        },
        "report_page": 11
      }
    },
    "B-J": {
      "balcony": {
        "label": "עומק מרפסת בינוני",
        "tone": "info",
        "fields": [
          "balcony"
        ],
        "evidence": {
          "balcony": "מרפסת שמש מלבנית עליונה, כ־5.00×2.40 מ׳ בקירוב לפי קווי המידה, כניסה ישירה מהסלון. עומק בינוני, לבדוק שולחן ופתיחת הזיגוג."
        },
        "report_page": 12
      },
      "interior": {
        "label": "סלון צר יחסית",
        "tone": "warning",
        "fields": [
          "living"
        ],
        "evidence": {
          "living": "סלון צר יחסית, 3.55 מ׳ רוחב ומידה אורכית 4.75 מ׳; TV בצד הימני מול ספה שמאלית, פתח מרפסת בחזית העליונה ופינת אוכל צמודה. ריהוט רחב עלול לצמצם מעבר."
        },
        "report_page": 12
      }
    },
    "B-K": {
      "balcony": {
        "label": "מרפסת גג עם רצועה צרה",
        "tone": "info",
        "fields": [
          "balcony"
        ],
        "evidence": {
          "balcony": "מרפסת גג בצד ימין, עם התרחבות ליד המטבח ורצועה לאורך הסלון (כ־2.38 מ׳ במקטע הצר). לא לכלול מרפסת קומה 7 שמסומנת מעבר לקונטור העליון."
        },
        "report_page": 13
      },
      "interior": {
        "label": "מסדרון ארוך",
        "tone": "warning",
        "fields": [
          "circulation"
        ],
        "evidence": {
          "circulation": "כניסה מאזור הגרעין לציבורי, מעבר ארוך לחדרים; רחצה כללית, רחצה סמוכה לממ״ד, רחצת הורים ושירותים קטנים נפרדים מסומנים."
        },
        "report_page": 13
      }
    },
    "B-L": {
      "balcony": {
        "label": "מרפסת גג רחבה",
        "tone": "info",
        "fields": [
          "balcony"
        ],
        "evidence": {
          "balcony": "מרפסת גג גדולה בצד ימין לכל אורך החדרים, עם מקטעים ברוחב כ־2.38–3.75 מ׳. כניסה מהסלון; לבדוק אילו פתחים נוספים מאפשרים גישה."
        },
        "report_page": 14
      },
      "interior": {
        "label": "ציר צפייה ב-TV לבדיקה",
        "tone": "warning",
        "fields": [
          "living"
        ],
        "evidence": {
          "living": "סלון רחב כ־4.72×5.42 מ׳; TV על הקיר התחתון הפנימי, הספה השמאלית והכורסה ליד הזיגוג מוצבות בזווית אליו. עדיף לבדוק ספה הפונה ישירות למסך בלי חסימת מרפסת."
        },
        "report_page": 14
      }
    },
    "B-M": {
      "balcony": {
        "label": "מרפסת גג מדורגת",
        "tone": "info",
        "fields": [
          "balcony"
        ],
        "evidence": {
          "balcony": "מרפסת גג מדורגת בדרום, פתיחה מהסלון וזיגוג רחב; יש אזור מסומן מרפסת קומה 7 לצד האוכל שאינו בהכרח נגיש מהדירה."
        },
        "report_page": 15
      },
      "interior": {
        "label": "חלל ציבורי נדיב",
        "tone": "success",
        "fields": [
          "flex"
        ],
        "evidence": {
          "flex": "חלל ציבורי נדיב וגמישות לפינת עבודה; 3 חדרי שינה, ללא חדר נוסף מופרד."
        },
        "report_page": 15
      }
    },
    "C-A": {
      "balcony": {
        "label": "חצר / ריצוף לבדיקה",
        "tone": "info",
        "fields": [
          "balcony"
        ],
        "evidence": {
          "balcony": "מרפסת/משטח מרוצף עליון נפתח מהסלון, משטח צר נוסף למערב וחצר פרטית ירוקה בקומה 1. פער שטח המרפסת מול המדידה; לא כל חצר היא מרפסת."
        },
        "report_page": 3
      },
      "interior": {
        "label": "אגפי שינה מפוצלים",
        "tone": "warning",
        "fields": [
          "circulation",
          "flex"
        ],
        "evidence": {
          "circulation": "כניסה מאזור המעליות למעבר חדרים/מטבח; אגפי חדרים מפוצלים מעל ומתחת לסלון, רחצה כללית, רחצת הורים ושירותי אורחים. קרבה למבואה וחדר פסולת דורשת בדיקה.",
          "flex": "מספר רב של חדרים, חלל אירוח רחב יחסית; פיצול חדרי השינה ותנועת הכניסה מגבילים פרטיות."
        },
        "report_page": 3
      }
    },
    "C-B": {
      "balcony": {
        "label": "חצר / ריצוף לבדיקה",
        "tone": "info",
        "fields": [
          "balcony"
        ],
        "evidence": {
          "balcony": "משטח מרוצף וחצר פרטית עליונה, גישה מהסלון. לבדוק שיוך החצר/שטח החוץ החוזי ופרטיות מול שכנים."
        },
        "report_page": 4
      },
      "interior": {
        "label": "מרווח ספה ויציאה לבדיקה",
        "tone": "warning",
        "fields": [
          "living"
        ],
        "evidence": {
          "living": "סלון ברוחב מסומן 4.00 מ׳, TV על הקיר השמאלי, ספה בצד ימין וספה נוספת סמוכה לזיגוג העליון. דרך היציאה למשטח המרוצף עוברת לצד הספה, לבדוק מרווח."
        },
        "report_page": 4
      }
    },
    "C-C": {
      "balcony": {
        "label": "חצר / ריצוף לבדיקה",
        "tone": "info",
        "fields": [
          "balcony"
        ],
        "evidence": {
          "balcony": "משטח מרוצף וחצר פרטית בתחתית, נגיש מהסלון. יש לבדוק גבולות חצר מול החצר השכנה וגישה מחדר ההורים."
        },
        "report_page": 5
      },
      "interior": {
        "label": "מטבח רחוק מפינת אוכל",
        "tone": "warning",
        "fields": [
          "flex"
        ],
        "evidence": {
          "flex": "שלושה חדרי שינה ושטח מגורים פתוח; חלוקה משפחתית טובה, אך המטבח ופינת האוכל מרוחקים זה מזה."
        },
        "report_page": 5
      }
    },
    "C-D": {
      "balcony": {
        "label": "חצר / ריצוף לבדיקה",
        "tone": "info",
        "fields": [
          "balcony"
        ],
        "evidence": {
          "balcony": "משטח מרוצף דרומי מהסלון וחצר פרטית; משטח מרוצף צר במערב לצד חדר השינה. קיים פער גם בשטח המגורים וגם המרפסת מול המדידה."
        },
        "report_page": 6
      },
      "interior": {
        "label": "תכנון ארונות ומעברים",
        "tone": "warning",
        "fields": [
          "flex"
        ],
        "evidence": {
          "flex": "ציבורי רחב, 3 חדרי שינה; האגף הלא אחיד מצריך תכנון ארונות ומרווחי מעבר."
        },
        "report_page": 6
      }
    },
    "C-E": {
      "balcony": {
        "label": "מרפסת מלבנית",
        "tone": "info",
        "fields": [
          "balcony"
        ],
        "evidence": {
          "balcony": "מרפסת מלבנית לאורך החזית השמאלית, כניסה מהסלון. המשטח העליון מסומן חצר פרטית קומה 1/פרגולה, ואינו מרפסת E בקומה הטיפוסית."
        },
        "report_page": 7
      },
      "interior": {
        "label": "אגף חדרים מופרד",
        "tone": "success",
        "fields": [
          "flex"
        ],
        "evidence": {
          "flex": "אגף חדרים ברור ומופרד, נוח למשפחה ולעבודה בחדר אחד; מיקום TV אפשרי ללא כיסוי חלון."
        },
        "report_page": 7
      }
    },
    "C-F": {
      "balcony": {
        "label": "מרפסת מלבנית",
        "tone": "info",
        "fields": [
          "balcony"
        ],
        "evidence": {
          "balcony": "מרפסת שמש מלבנית בחלק העליון, פתיחה מזוגגת מהסלון. ספה נוספת לאורך הזיגוג; לבדוק אם היא מפריעה למעבר."
        },
        "report_page": 8
      },
      "interior": {
        "label": "מרווח ספה ויציאה לבדיקה",
        "tone": "warning",
        "fields": [
          "living"
        ],
        "evidence": {
          "living": "סלון ברוחב מסומן 4.00 מ׳, TV על הקיר השמאלי, ספה בצד ימין וספה נוספת סמוכה לזיגוג העליון. דרך היציאה למשטח המרוצף עוברת לצד הספה, לבדוק מרווח."
        },
        "report_page": 8
      }
    },
    "C-G": {
      "balcony": {
        "label": "מרפסת לשולחן בתנאי מעבר",
        "tone": "success",
        "fields": [
          "balcony"
        ],
        "evidence": {
          "balcony": "מרפסת שמש מלבנית דרומית, פתיחה ישירה מהסלון; חזית רחבה, מתאים לישיבה או שולחן בתנאי שנותר מעבר. אין להוסיף חצר קומה 1."
        },
        "report_page": 9
      },
      "interior": {
        "label": "מטבח רחוק מפינת אוכל",
        "tone": "warning",
        "fields": [
          "flex"
        ],
        "evidence": {
          "flex": "שלושה חדרי שינה ושטח מגורים פתוח; חלוקה משפחתית טובה, אך המטבח ופינת האוכל מרוחקים זה מזה."
        },
        "report_page": 9
      }
    },
    "C-H": {
      "balcony": {
        "label": "מרפסת מאורכת",
        "tone": "info",
        "fields": [
          "balcony"
        ],
        "evidence": {
          "balcony": "מרפסת שמש מאורכת לאורך החזית השמאלית, נפתחת מהסלון; כיוון מערב, אור אחר הצהריים אפשרי. לא לכלול את החצר והפרגולה המסומנות של קומה 1."
        },
        "report_page": 10
      },
      "interior": {
        "label": "הפרדה בין ציבורי לפרטי",
        "tone": "success",
        "fields": [
          "flex"
        ],
        "evidence": {
          "flex": "שינוי ניכר לעומת D בקומה 1: חדרים מרוכזים בדרום ומרפסת במערב. הפרדה ציבורי־פרטי טובה ועמדת עבודה בחדר קטן."
        },
        "report_page": 10
      }
    },
    "C-I": {
      "balcony": {
        "label": "מרפסת גג גדולה",
        "tone": "info",
        "fields": [
          "balcony"
        ],
        "evidence": {
          "balcony": "מרפסת גג מלבנית גדולה בצד הדרומי עם גישה מהסלון. אין לכלול את מרפסת קומה 7 המופיעה לצד מערב."
        },
        "report_page": 11
      },
      "interior": {
        "label": "מעברים ארוכים",
        "tone": "warning",
        "fields": [
          "circulation"
        ],
        "evidence": {
          "circulation": "כניסה ליד הלובי אל הציבורי ומסדרון חדרים סביב הגרעין; כמה רחצות ושירותים, אגף חדרים רחב אך מעברים ארוכים."
        },
        "report_page": 11
      }
    },
    "C-J": {
      "balcony": {
        "label": "מרפסת גג רחבה",
        "tone": "info",
        "fields": [
          "balcony"
        ],
        "evidence": {
          "balcony": "מרפסת גג רחבה בדרום עם עומק מסומן כ־5.25–6.00 מ׳, גישה מרכזית מהסלון. יש פער משמעותי במרפסת וגם פער בשטח הדירה."
        },
        "report_page": 12
      },
      "interior": {
        "label": "מעבר ארוך",
        "tone": "warning",
        "fields": [
          "circulation"
        ],
        "evidence": {
          "circulation": "ממבואה לגרעין הציבורי, מעבר אורכי לחדרים בצד ימין; רחצות מפוזרות סמוך לחדרים, נגישות טובה אך מעבר ארוך."
        },
        "report_page": 12
      }
    },
    "D-A": {
      "balcony": {
        "label": "חצר / ריצוף לבדיקה",
        "tone": "info",
        "fields": [
          "balcony"
        ],
        "evidence": {
          "balcony": "קומה 1: משטח מרוצף נפתח מהסלון לחצר פרטית בחזית העליונה. המשטח והחצר אינם בהכרח שטח המרפסת החוזי."
        },
        "report_page": 3
      },
      "interior": {
        "label": "מסדרון ארוך",
        "tone": "warning",
        "fields": [
          "circulation"
        ],
        "evidence": {
          "circulation": "כניסה מהמבואה ישר לפינת האוכל; מסדרון ארוך לאורך אגף החדרים. רחצת הורים ורחצה כללית בסמוך לחדר שירות; כמה דלתות משני הצדדים."
        },
        "report_page": 3
      }
    },
    "D-B": {
      "balcony": {
        "label": "חצר / ריצוף לבדיקה",
        "tone": "info",
        "fields": [
          "balcony"
        ],
        "evidence": {
          "balcony": "משטח מרוצף וחצר פרטית בחזית העליונה נגישים מהסלון. פער שטח המרפסת בין המדידה למלאי מצריך אישור שטח חוזי."
        },
        "report_page": 4
      },
      "interior": {
        "label": "ציר תנועה ליד אוכל",
        "tone": "warning",
        "fields": [
          "flex"
        ],
        "evidence": {
          "flex": "3 חדרי שינה ואירוח במקטע אחד; אפשר חדר עבודה, אך ציר התנועה תלוי בהעמדת האוכל."
        },
        "report_page": 4
      }
    },
    "D-C": {
      "balcony": {
        "label": "חצר / ריצוף לבדיקה",
        "tone": "info",
        "fields": [
          "balcony"
        ],
        "evidence": {
          "balcony": "ריצוף/חצר פרטית בדרום וברצועת הצד, גישה מהסלון; קיים פער שטח למרפסת באקסל."
        },
        "report_page": 5
      },
      "interior": {
        "label": "שולחן סמוך לפתח חוץ",
        "tone": "warning",
        "fields": [
          "living"
        ],
        "evidence": {
          "living": "ציבורי משולב ברוחב מסומן כ־6.70 מ׳ ועומק מקטע המטבח כ־3.65. TV משורטט על הקיר השמאלי, ספה מולו; שולחן האוכל סמוך לפתח החוץ התחתון. יש לוודא אינו חוסם יציאה."
        },
        "report_page": 5
      }
    },
    "D-D": {
      "balcony": {
        "label": "חצר / ריצוף לבדיקה",
        "tone": "info",
        "fields": [
          "balcony"
        ],
        "evidence": {
          "balcony": "משטח מרוצף בצד המערבי של הסלון וחצר/ריצוף נוסף בדרום. חזית מערבית דורשת הצללה ופרטיות בקומה 1; לא לכלול אוטומטית חצר בשטח מכר."
        },
        "report_page": 6
      },
      "interior": {
        "label": "השתקפות TV לבדיקה",
        "tone": "warning",
        "fields": [
          "living"
        ],
        "evidence": {
          "living": "סלון ברוחב 4.60 מ׳, TV משורטט על הקיר הימני מול הספה לאורך הזיגוג המערבי; מרחק משוער כ־3–3.5 מ׳. לבדוק השתקפות וספה ליד פתח החוץ."
        },
        "report_page": 6
      }
    },
    "D-E": {
      "balcony": {
        "label": "יחס רוחב־עומק שימושי",
        "tone": "success",
        "fields": [
          "balcony"
        ],
        "evidence": {
          "balcony": "מרפסת שמש מלבנית כ־4.05×2.95 מ׳, נפתחת מהסלון לחזית העליונה; קרובה למרפסת F מעבר למחיצה. יחס רוחב־עומק שימושי."
        },
        "report_page": 7
      },
      "interior": {
        "label": "מסדרון ארוך",
        "tone": "warning",
        "fields": [
          "circulation"
        ],
        "evidence": {
          "circulation": "כניסה מהמבואה ישר לפינת האוכל; מסדרון ארוך לאורך אגף החדרים. רחצת הורים ורחצה כללית בסמוך לחדר שירות; כמה דלתות משני הצדדים."
        },
        "report_page": 7
      }
    },
    "D-F": {
      "balcony": {
        "label": "מרפסת מלבנית",
        "tone": "info",
        "fields": [
          "balcony"
        ],
        "evidence": {
          "balcony": "מרפסת שמש כ־4.05×2.95 מ׳ בחזית העליונה, פתיחה מהסלון. משותפת קו מחיצה עם E; לבדוק פרטיות ומיקום שולחן."
        },
        "report_page": 8
      },
      "interior": {
        "label": "ציר תנועה ליד אוכל",
        "tone": "warning",
        "fields": [
          "flex"
        ],
        "evidence": {
          "flex": "3 חדרי שינה ואירוח במקטע אחד; אפשר חדר עבודה, אך ציר התנועה תלוי בהעמדת האוכל."
        },
        "report_page": 8
      }
    },
    "D-G": {
      "balcony": {
        "label": "עומק מרפסת בינוני",
        "tone": "info",
        "fields": [
          "balcony"
        ],
        "evidence": {
          "balcony": "מרפסת שמש דרומית, כ־4.95×2.40 מ׳ לפי המידות; כניסה מהציבורי, שולחן אוכל סמוך לפתיחה. עומק בינוני ותכנית מלבנית."
        },
        "report_page": 9
      },
      "interior": {
        "label": "שולחן סמוך לפתח חוץ",
        "tone": "warning",
        "fields": [
          "living"
        ],
        "evidence": {
          "living": "ציבורי משולב ברוחב מסומן כ־6.70 מ׳ ועומק מקטע המטבח כ־3.65. TV משורטט על הקיר השמאלי, ספה מולו; שולחן האוכל סמוך לפתח החוץ התחתון. יש לוודא אינו חוסם יציאה."
        },
        "report_page": 9
      }
    },
    "D-H": {
      "balcony": {
        "label": "מרפסת מלבנית",
        "tone": "info",
        "fields": [
          "balcony"
        ],
        "evidence": {
          "balcony": "מרפסת שמש מלבנית 2.75×5.15 מ׳ לפי המידות, בגישה מהסלון לצד שמאל. כיוון מערב־צפון־מערב; פער 1.74 מ״ר בין מלאי למדידה העצמאית."
        },
        "report_page": 10
      },
      "interior": {
        "label": "השתקפות TV לבדיקה",
        "tone": "warning",
        "fields": [
          "living"
        ],
        "evidence": {
          "living": "סלון ברוחב 4.60 מ׳, TV משורטט על הקיר הימני מול הספה לאורך הזיגוג המערבי; מרחק משוער כ־3–3.5 מ׳. לבדוק השתקפות וספה ליד פתח החוץ."
        },
        "report_page": 10
      }
    },
    "D-I": {
      "balcony": {
        "label": "מרפסת גג רחבה",
        "tone": "info",
        "fields": [
          "balcony"
        ],
        "evidence": {
          "balcony": "מרפסת גג מלבנית עליונה רחבה, כ־11.01×5.35 מ׳ לפי מידות מקטע, פתיחה נרחבת מהציבורי. המרפסת מסומנת סמוכה ל-J עם קו חלוקה."
        },
        "report_page": 11
      },
      "interior": {
        "label": "מעברים ארוכים",
        "tone": "warning",
        "fields": [
          "circulation",
          "flex"
        ],
        "evidence": {
          "circulation": "גישה מהלובי לציבורי ומעבר ארוך סביב גרעין המדרגות/מעליות לאגף חדרים; מספר רחצות וחלל שירות. פרטיות טובה יחסית לצד שטחי תנועה.",
          "flex": "5 חדרי שינה וגודל ציבורי רב מאפשרים אזורי אירוח/משחק/עבודה. מסדרונות ארוכים ותחזוקת מרפסת גדולה הם תמורה לתכנון."
        },
        "report_page": 11
      }
    },
    "D-J": {
      "balcony": {
        "label": "מרפסת גג רחבה",
        "tone": "info",
        "fields": [
          "balcony"
        ],
        "evidence": {
          "balcony": "מרפסת גג רחבה מאוד בחזית העליונה (כ־11.01×5.35 מ׳ במקטע המסומן), גישה מהסלון; קו הפרדה מול I. מרפסת קומה 7 בתחתית לא נכללת אוטומטית."
        },
        "report_page": 12
      },
      "interior": {
        "label": "מעברים ארוכים",
        "tone": "warning",
        "fields": [
          "circulation"
        ],
        "evidence": {
          "circulation": "כניסה מהלובי בצד הסלון, אגף החדרים נמשך לאורך ימין ותחתית ונפרד מהציבורי; כמה רחצות, כביסה ושירותים לאורך המסדרון."
        },
        "report_page": 12
      }
    }
  },
  "filters": [
    [
      "air2",
      "2+ כיווני אוויר"
    ],
    [
      "noView",
      "ללא חסימה מזוהה"
    ],
    [
      "winter5",
      "לפחות 5 ש׳ שמש חורף"
    ],
    [
      "noWasteHigh",
      "אשפה: לא סווגה גבוהה (ללא לא־מאומת)"
    ],
    [
      "cover",
      "קירוי אנכי סביר"
    ],
    [
      "outer",
      "חזית סלון חיצונית"
    ],
    [
      "noGaps",
      "ללא פערי סף במתוקן או אי־התאמת חדרים במוצג"
    ]
  ],
  "notes": [
    "Do not change prices, ranks or weights.",
    "Type labels are qualitative existing observations, not independently measured or clearance guarantees.",
    "Thresholds are display conventions proposed for user approval; not statutory criteria.",
    "Apply exact building+unit+floor+type+market+plan page join; revalidate for new drawings.",
    "Missing values never pass positive filters.",
    "No new municipal download or source update."
  ]
}
;