# BINA — AI API Contract v0.2: Proposed Amendments

**الحالة:** Proposed changes — للمراجعة والاتفاق بين تيم الـ AI وتيم الـ Backend قبل التنفيذ.

**المرجع:** `AI_API_CONTRACT.md` — Draft v0.1.

**الهدف:** توحيد الـ API Contract مع الـ Unified System Architecture، وحل المشكلات المرتبطة بإدارة المهام، وتحليل المخططات، ومراجعة المهندس، ودقة الحسابات، دون تغيير توزيع المسؤوليات أو إضافة تعقيد غير ضروري في مرحلة الـ MVP.

هذا الملف قائمة تعديلات شاملة على النسخة الحالية، وليس بديلًا كاملًا عنها أو وصفًا لتنفيذ قائم. تُدمج التعديلات بعد اعتمادها من التيمين. أمثلة JSON أدناه مقترحة وليست عقودًا مختبرة أو نهائية.

---

## 1. Architecture & Ownership — تثبيت توزيع المسؤوليات

نحتفظ بالقرارات الموجودة في §1 و§2 من العقد الحالي:

- **Frontend:** Angular؛ لا يتواصل مباشرة مع الـ AI Service.
- **Backend:** Java / Spring Boot؛ المسؤول عن المستخدمين والصلاحيات والمشروعات والملفات والمهام والإصدارات والاعتماد والحسابات النهائية.
- **AI Service:** Python / FastAPI؛ مسؤولة عن استخراج المخططات، Computer Vision، OCR، استخراج الأبعاد، إعادة بناء الـ 2D، والتحقق الهندسي.
- **Communication:** Internal REST API + JSON + OpenAPI.
- **Database:** MySQL 8.4، المصدر الرسمي لبيانات التطبيق والـ Jobs والإصدارات والنتائج المعتمدة.
- **Storage:** S3-compatible Object Storage، وMinIO مقترح محليًا.
- **Authentication:** Internal API Key مع اتصال خاص بين الخدمات؛ لا تُعرض خدمة AI للإنترنت مباشرة.
- **Calculations:** Quantity Takeoff، Material Breakdown، Cost، Carbon، Waste، What-If، والتوصيات من مسؤوليات Backend. إعادة حساب المساحة والطول والمحيط الناتجة عن Geometry Validation داخل AI لا تُعد Quantity Takeoff.
- **Material Catalog:** قاعدة البيانات مصدر البيانات المعتمدة للحسابات، والـ External APIs تستخدم للتحديث بعد التحقق. يُحفظ مصدر البيانات ووحدتها وتاريخها وإصدارها مع نتائج الحسابات.
- **AI Orchestrator:** Custom Orchestrator داخلي مقترح؛ لا حاجة لإظهار LangGraph أو CrewAI أو تفاصيل النماذج في الـ API Contract. يمكن تغيير التنفيذ الداخلي دون كسر العقد.

لا نحتاج Endpoints داخل AI لحساب التكلفة أو الكربون أو الحصر النهائي. لو احتجنا Python optimization library مستقبلًا، نتفق على عقد مستقل لها ويظل Backend مسؤولًا عن اعتماد النتائج.

## 2. Asynchronous Processing & Job Management

**الأولوية: عالية — تعديل §1 و§4 و§7.**

### 2.1 الفصل بين Business Job وAI Execution Job

نحتفظ بالتصميم الموجود: `POST /v1/analyses` يرجع `202 Accepted` و`aiJobId`، والـ Backend يتابع الحالة عبر Polling. لا توجد Callbacks في v1.

| المسؤولية | المالك |
|---|---|
| إنشاء المهمة وإدارة دورة حياتها الرسمية | Spring Boot |
| حفظ حالة المهمة وربطها بالمشروع | MySQL Job Table |
| Claim / Submit / Poll / Retry / Cancel | Spring Boot Workers |
| تشغيل المعالجة الفنية | Python Execution Worker |
| حالة التنفيذ المؤقتة والتقدم والنتيجة قبل الاستلام | AI Execution State Store |
| حفظ النتائج والإصدارات المعتمدة | Spring Boot / MySQL |
| الاعتماد | Engineer + Spring Boot |

### 2.2 آلية التنفيذ المقترحة

1. الـ Backend يحفظ الملف وينشئ Business Job ومعرف طلب ثابتًا `requestId`.
2. Worker يستلم المهمة بصورة آمنة، ويرسل الطلب إلى FastAPI.
3. الـ AI يحفظ سجل التنفيذ بصورة مستمرة قبل إرجاع `202`، ويضيف المهمة إلى قائمة تنفيذ محدودة السعة.
4. Python Worker يشغل الموديل ومراحل الـ Pipeline دون حجب HTTP request thread/event loop.
5. Backend Worker يتابع الحالة ويخزن `aiJobId` والتقدم والنتائج.
6. عند نجاح التحليل تُحفظ النتيجة في Backend وتتحول المهمة إلى `AWAITING_ENGINEER_REVIEW`، وليس `APPROVED`.
7. بعد المراجعة والـ Geometry Validation والاعتماد، يبدأ Backend الحسابات.

### 2.3 التخزين والاستعادة

- لا تعتمد AI Service على In-Memory Dictionary وحده لتخزين حالة المهام أو الـ Idempotency.
- للـ MVP مع AI replica واحدة: SQLite + Persistent Volume + Local Execution Worker خيار مقترح، وليس قرارًا منفذًا. يجب أن يتحمل إعادة التشغيل ضمن نفس الـ volume.
- يحتفظ سجل التنفيذ بـ `requestId`، `aiJobId`، fingerprint للطلب، الحالة، المرحلة، التقدم، timestamps، result/error، cancellation flag.
- تحدد سياسة عند إعادة التشغيل: إعادة جدولة `QUEUED`، واستعادة `RUNNING` من checkpoint إن توفر أو إعادة التنفيذ بشكل محدود وآمن، وإلا إرجاع خطأ retryable واضح. لا تظل المهام معلقة بلا نهاية.
- تحتفظ AI بنتائج التنفيذ المكتمل لمدة 24 ساعة على الأقل وفق العقد الحالي، ويحفظها Backend فور الاستلام. تُحفظ مفاتيح idempotency طوال نافذة إعادة المحاولة والاستعادة المتفق عليها؛ لا يجوز انتهاء السجل أثناء التنفيذ.
- لا نحتاج Redis أو Celery في المرحلة الأولى إذا كفت هذه الآلية. نعيد تقييمها عند تشغيل أكثر من AI replica أو الحاجة إلى distributed workers. SQLite المحلية ليست مخزنًا مشتركًا للتوسع الأفقي.

### 2.4 الحالات وإدارة التزامن

- AI execution: `QUEUED`, `RUNNING`, `SUCCEEDED`, `FAILED`, `CANCELLED`.
- Backend workflow (مقترح): `PENDING`, `SUBMITTED`, `PROCESSING`, `AWAITING_ENGINEER_REVIEW`, `VALIDATION_PENDING`, `APPROVED`, `COMPLETED`, `FAILED`, `CANCELLED`.
- `SUCCEEDED` يعني نجاح تحليل المخطط، وليس صحة كل عنصر أو اعتماد المقاييس والحسابات.
- Spring Workers تستخدم `SELECT ... FOR UPDATE SKIP LOCKED` داخل transaction قصيرة للـ claim، مع lease/heartbeat أو آلية استعادة مشابهة، وعدم الاحتفاظ بقفل DB أثناء اتصال الشبكة. الـ idempotency تمنع تكرار تنفيذ نفس الطلب المنطقي؛ لا ندّعي ضمان exactly-once في كل سيناريو فشل.
- ضبط `AI_MAX_CONCURRENT_JOBS` وسعة GPU والـ queue وفق Benchmark. القيمة الحالية 2 نقطة بداية وليست قياس أداء.

## 3. Supported Formats & Capabilities

**الأولوية: عالية — تعديل §4.1 و§5 و§9.**

| Format | حالة الدعم المقترحة |
|---|---|
| PDF | MVP — الصيغة الأولى المستهدفة، والجودة ما زالت قيد الاختبار |
| PNG / JPEG | توسع لاحق بعد اختبارات منفصلة |
| DWG / DXF | Roadmap بعد تطوير واختبار الـ parsers |
| IFC | Roadmap مستقبلية |
| TIFF | خارج نطاق MVP حاليًا |

- لا تُعلن صيغة على أنها مدعومة لمجرد وجود MIME type لها في العقد. يتم رفض الصيغ غير المفعلة برسالة `422 UNSUPPORTED_FORMAT`.
- تُراجع عناصر `COLUMN`, `BEAM`, `SLAB`؛ تظل امتدادات مخططة ما لم يثبت دعمها الفعلي. عناصر الـ MVP المستهدفة: `WALL`, `DOOR`, `WINDOW`, `ROOM`، مع `OPENING` إذا تم اختباره.
- الـ 2D أولوية، والـ 3D ليس شرطًا للنسخة الأولى.

### Endpoint مقترح: `GET /v1/capabilities`

مثال للتكوين المستهدف في MVP، وليس إعلانًا بأن الاختبارات اكتملت:

```json
{
  "supportedFormats": ["application/pdf"],
  "supportedElements": ["WALL", "DOOR", "WINDOW", "ROOM"],
  "reconstructionModes": ["2D"],
  "supportedSchemaVersions": ["1.1"],
  "multiPageMode": "PER_PAGE",
  "supportsScaleCalibration": true
}
```

يجب أن تعكس الاستجابة الإمكانيات المفعلة فعليًا في نسخة الخدمة، ويمكن إضافة `limits` لحجم الملف والصفحات والـ pixels بعد اعتماد القيم.

## 4. Semantic Model — فصل Geometry عن Materials & Finishes

**الأولوية: عالية — تعديل §5 و§6.**

وجود `classification: BRICK_WALL_25CM` أو `FLOOR_CERAMIC_60` في نتيجة الموديل قد يوحي بمعرفة نوع المادة من الرسم، بينما اكتشاف جدار أو قياس سمكه لا يثبت أنه طوب، واكتشاف غرفة لا يثبت نوع أرضيتها.

### التعديل المقترح

- `type`: نوع العنصر الهندسي.
- `geometry`: شكل العنصر وإحداثياته.
- `measurements`: الأبعاد الهندسية المتاحة؛ القيم غير المعروفة تكون `null` بدلًا من قيم مخترعة.
- `measurementSources`: مصدر كل قياس مثل `DETECTED`, `OCR`, `CONTEXT`, `ENGINEER`, `DEFAULT`, `UNKNOWN`, `GEOMETRY`.
- `material`: نوع المادة إن توفر دليل أو اختيار معتمد.
- `finishes`: قائمة مستقلة للتشطيبات؛ تتولاها مراجعة المهندس وBackend Catalog.
- `classification`: يمكن الاحتفاظ به كتصنيف هندسي محايد أو جعله nullable؛ لا يُفرض تصنيف إنشائي خاص بمادة لم يتم إثباتها. روابط `construction_rules` يحددها Backend بعد تأكيد المادة والمواصفات.
- احتفظ بـ `confidence` و`ambiguous` و`labels` و`clarifications` و`hostWallId` و`boundaryWallIds` بحسب نوع العنصر. لا تعتبر confidence إثباتًا لمواصفات المادة.

مثال لعنصر بعد اكتشافه، عندما يكون المقياس معروفًا لكن المادة والارتفاع غير معلومين:

```json
{
  "id": "wall-001",
  "type": "WALL",
  "classification": null,
  "geometry": {
    "kind": "LINE",
    "points": [[0, 0], [4.5, 0]]
  },
  "measurements": {
    "lengthM": 4.5,
    "thicknessM": 0.25,
    "heightM": null
  },
  "measurementSources": {
    "lengthM": "GEOMETRY",
    "thicknessM": "DETECTED",
    "heightM": "UNKNOWN"
  },
  "material": {"value": null, "source": "UNKNOWN"},
  "finishes": [],
  "confidence": 0.98,
  "ambiguous": true,
  "labels": []
}
```

### Shared Classification List

- تُحفظ قائمة التصنيفات الإنشائية والتشطيبات الحالية في الـ Backend وتُربط بقواعد الحصر.
- لا يُطلب من AI استنتاج مادة أو تشطيب غير ظاهر في المخطط.
- يمكن لـ AI إرسال اقتراح مؤيد بنص OCR أو سياق صريح، ويؤكده المهندس عند الحاجة.
- يتم فصل قبول الـ Geometry عن جاهزية حساب البنود؛ نقص المادة أو التشطيب لا يمنع مراجعة الشكل الهندسي، لكنه يمنع الحساب المتأثر إلى أن تُستكمل البيانات المطلوبة.
- What-If Scenarios يمكنها تغيير المواد والتشطيبات دون تعديل الـ Geometry الأساسي، مع الاحتفاظ بإصدار البيانات المستخدمة.

## 5. Scale Detection & Engineer Calibration

**الأولوية: عالية — تعديل §3 و§4 و§5.**

العقد الحالي يعتبر `SCALE_NOT_DETECTED` خطأ 422. المقترح ألا نفشل التحليل بسبب عدم معرفة المقياس فقط.

### السلوك المطلوب

1. يحاول AI تحديد المقياس من الأبعاد والنصوص والـ metadata أو السياق المقدم.
2. إذا لم يمكن إثباته، يكمل الكشف وإعادة البناء بإحداثيات Pixels على الـ processed canvas.
3. يرسل حالة المقياس `UNKNOWN` أو `NEEDS_CALIBRATION` وClarification حرجة على مستوى المخطط.
4. يحدد المهندس نقطتين على المخطط ومسافة حقيقية معلومة بالمتر، أو يقدم معايرة أخرى موثوقة.
5. يتم حساب `metersPerPixel` ثم تحويل الإحداثيات والتحقق من النموذج المعدل وتحديث جميع القياسات المتأثرة. المعايرة بنقطتين تفترض مقياسًا موحدًا؛ عند وجود تشوه أو مقياس غير موحد يجب طلب معايرة إضافية أو منع الاعتماد.
6. لا يبدأ Quantity Takeoff قبل اعتماد المقياس والقياسات اللازمة.

```json
{
  "schemaVersion": "1.1",
  "drawing": {
    "coordinateSystem": "PIXEL",
    "unit": "PIXEL",
    "scale": null,
    "scaleStatus": "NEEDS_CALIBRATION",
    "scaleSource": "UNKNOWN",
    "canvas": {
      "widthPx": 4961,
      "heightPx": 3508,
      "metersPerPixel": null
    }
  },
  "clarifications": [
    {
      "id": "q-scale-001",
      "elementId": null,
      "field": "drawing.scale",
      "severity": "CRITICAL",
      "question": "Please select two points and enter the real distance in meters.",
      "answerType": "SCALE_CALIBRATION"
    }
  ]
}
```

مثال لبيانات المعايرة التي تُرسل مع النموذج المعدل:

```json
{
  "pointA": [100, 100],
  "pointB": [1100, 100],
  "distanceM": 10.0,
  "source": "ENGINEER"
}
```

في المثال `metersPerPixel = 0.01`. يجب ألا تستخدم حقول `lengthM` و`areaM2` قياسات pixel قبل المعايرة. يمكن استخدام حقول مؤقتة منفصلة أو ترك القياسات المترية `null`. يُعاد `422` عند فشل المعالجة فعليًا أو إدخال معايرة غير صالحة، لا لمجرد غياب المقياس من الرسم.

## 6. Geometry Schema & Coordinate Transform

**الأولوية: عالية — تعديل §3 و§5.**

### 6.1 الأشكال الهندسية

| Geometry kind | الاستخدام | النطاق |
|---|---|---|
| `LINE` | الجدران المستقيمة وفتحاتها | MVP |
| `POLYGON` | الغرف والمساحات | MVP |
| `POINT` | تمثيل عناصر نقطية مثل الأعمدة | عند تفعيل نوع العنصر |
| `POLYLINE` | المسارات متعددة المقاطع | امتداد مقترح |
| `ARC` | الأقواس والعناصر المنحنية | مستقبلًا |
| `MULTIPOLYGON` | الأشكال المركبة | مستقبلًا |

- لا تُفعّل الأنواع المستقبلية إلا بعد تعريف JSON schema والتحقق ودعم العرض والحسابات.
- تحديد قواعد كل شكل، عدد النقاط الأدنى، polygon closure، اتجاه النقاط، وإمكانية الـ holes عند دعمها.
- التحقق من عدم وجود self-intersections أو عناصر صفرية الطول أو مراجع مفقودة أو فتحات خارج الجدار، ضمن tolerance محددة بعد الاختبار.
- الحفاظ على العلاقات بين الجدران والغرف والأبواب والنوافذ. الـ wall centerline مع السماكة وصف مناسب للجدار المستقيم في MVP؛ لا يتم افتراض أن centerline بمفرده يكفي لكل حالات الحصر.

### 6.2 الإحداثيات والتحويل

- الاحتفاظ بنظام origin أعلى اليسار، x يمينًا وy للأسفل، كما في العقد الحالي.
- تحديد `coordinateSystem` بوضوح: `METRIC` أو `PIXEL`، وعدم الخلط بينهما داخل نموذج واحد.
- إضافة معلومات التحويل بين الـ original raster والـ processed canvas عند تطبيق Crop / Rotation / Deskew / Resize؛ يفضل homogeneous 3×3 matrix مع تعريف اتجاه التحويل وترتيب القيم.
- تحديد page index (يبدأ من 1) وrender DPI وحجم الـ original raster وإحداثيات الـ crop إن وجدت. بالنسبة للـ PDF، يجب تعريف فضاء الـ original raster وعلاقته بالصفحة بوضوح إذا احتجنا overlay على ملف PDF نفسه.

```json
{
  "canvas": {
    "widthPx": 4961,
    "heightPx": 3508,
    "originalWidthPx": 4961,
    "originalHeightPx": 3508,
    "renderDpi": 300,
    "metersPerPixel": 0.00847,
    "originalToProcessed": [[1, 0, 0], [0, 1, 0], [0, 0, 1]]
  }
}
```

المصفوفة في المثال identity فقط للتوضيح. عند المقياس المعروف وفي نظام processed canvas بدون offsets إضافية: `pixelX = x / metersPerPixel` و`pixelY = y / metersPerPixel`. التحويل للمخطط الأصلي يستخدم معكوس المصفوفة عند صلاحيتها.

- الاحتفاظ بالدقة الحسابية داخليًا، واستخدام rounding عند العرض أو حسب قاعدة حساب محددة في Backend. لا نقرّب كل الأطوال إلى 3 decimals مبكرًا قبل العمليات الهندسية.
- Backend يستخدم BigDecimal بالقيم وسياسات التقريب المتفق عليها. يجب الاتفاق على tolerances الواقعية بدل ادعاء دقة مليمترية من نموذج مبني على صورة.

## 7. Output Artifacts — Original / Processed / Clean 2D

**الأولوية: عالية — تعديل §4.1 و§4.2 و§5.**

نحتاج إلى فصل المخرجات:

| Artifact | الاستخدام |
|---|---|
| Original Plan | الملف الأصلي المخزن لدى Backend / Object Storage |
| Processed Canvas | الصورة المعالجة لعرض overlay والمراجعة |
| Clean 2D Plan | إعادة بناء هندسية نظيفة؛ يمكن عرضها من JSON مباشرة أو حفظ preview اختياري |
| Detection Overlay | preview اختياري لعرض مناطق الكشف والأخطاء |
| Semantic Model | المصدر المعتمد للـ Geometry والمراجعة والحسابات بعد اعتماد المهندس |

### تعديل Request Output

```json
{
  "output": {
    "processedCanvasUploadUrl": "https://storage.example/...",
    "cleanPlanUploadUrl": "https://storage.example/...",
    "overlayUploadUrl": "https://storage.example/..."
  }
}
```

- `processedCanvasUploadUrl` مطلوب إذا كان الـ Backend يحتاج processed canvas؛ الرابطان الآخران اختياريان.
- الاتفاق على ترحيل `canvasUploadUrl` القديم إلى `processedCanvasUploadUrl`، مع دعم مؤقت للاسم القديم إن بدأ التنفيذ بالفعل أو إصدار schema واضح قبل الدمج.
- الـ AI ترفع artifacts باستخدام Presigned PUT URLs صادرة من Backend. يتم تعريف Content-Type المتوقع لكل artifact.
- الاستجابة النهائية تتضمن manifest للملفات التي تم إنتاجها وstatus لكل ملف مطلوب/اختياري؛ Backend يربطها بمفاتيح الـ Storage المحجوزة مسبقًا ويتحقق من وجودها قبل العرض. لا ترجع أو تسجل روابط التوقيع في logs أو result payload.
- يجب تعريف سلوك فشل رفع artifact مطلوب مقابل artifact اختياري. لا تُستخدم صورة clean plan كبديل عن Semantic Model.

## 8. Human-in-the-Loop, Clarifications & Revalidation

**الأولوية: عالية — تعديل §4.4 و§5.**

### 8.1 قواعد المراجعة

| الحالة | الإجراء المقترح |
|---|---|
| اسم غرفة غير معروف | سؤال اختياري ما لم يكن لازمًا لقاعدة حساب |
| Door/Window classification غير مؤكدة | مراجعة لازمة إذا تؤثر على الحصر |
| سمك جدار غير مؤكد | تأكيد إذا يلزم لحساب البند |
| Scale غير معروف | يمنع اعتماد النموذج المتري والحسابات |
| ارتفاع جدار غير معروف | طلب ارتفاع أو اعتماد قيمة مقترحة قبل الحساب المتأثر |
| غرفة غير مغلقة | منع اعتماد الشكل المتأثر أو حساب مساحته حسب خطورة المشكلة |
| مادة/تشطيب غير معروف | يحدده المهندس أو قواعد المشروع المعتمدة قبل الحساب المتأثر |

- قيمة ارتفاع 3.0 m في v0.1 مجرد اقتراح يظهر بوضوح كمصدر `DEFAULT`، ولا تعتبر قياسًا مكتشفًا أو معتمدًا تلقائيًا.
- `confidenceThreshold: 0.85` قيمة تجريبية، وليست حدًا نهائيًا مثبتًا. يمكن ضبط thresholds لكل نوع عنصر وموديل بعد تقييم مخططات حقيقية.
- Confidence منخفضة قد تنتج Clarification، لكن Confidence عالية لا تلغي تحقق الهندسة أو البيانات المفقودة.
- يُحدد `CRITICAL` للبيانات التي تمنع الاعتماد الهندسي، و`NORMAL` للبيانات الاختيارية؛ تُعرّف كذلك متطلبات الجاهزية للحسابات بشكل منفصل.
- Clarifications تدعم العنصر أو المخطط (`elementId: null`) مع `answerType` واضح مثل `CHOICE`, `NUMBER`, `TEXT`, `SCALE_CALIBRATION`. Backend يطبق الإجابات ويسجلها.
- الأسئلة والتنبيهات: دعم `language: ar/en` مقترح، والأفضل إرجاع `code` و`field` و`options` وstructured parameters ثابتة لتسهيل localization في Backend/Frontend. AI-generated question text اختياري وليس اعتمادًا إلزاميًا على LLM.

### 8.2 ربط Validation بإصدار النموذج

يبقى `POST /v1/validations` synchronous في الـ MVP، ولا يعيد تشغيل Detection. تتم مراجعته إذا كانت النماذج الكبيرة تتجاوز الزمن المستهدف.

```json
{
  "requestId": "6f1c2c1e-6a0e-4a52-9a3e-0b8f9f8a1d10",
  "modelVersionId": "mv-005",
  "model": {
    "schemaVersion": "1.1"
  }
}
```

المثال مختصر؛ `model` يجب أن يحتوي النموذج الكامل وفق JSON Schema المتفق عليه، مع calibration عند الحاجة.

```json
{
  "modelVersionId": "mv-005",
  "valid": false,
  "issues": [
    {
      "severity": "ERROR",
      "code": "OPENING_OUTSIDE_WALL",
      "elementIds": ["door-003", "wall-004"]
    }
  ],
  "recalculated": {
    "room-002": {"areaM2": 14.82, "perimeterM": 15.6}
  }
}
```

- Backend يطبق نتيجة الـ validation فقط على النسخة التي تم التحقق منها. إذا عدل المهندس المخطط أثناء انتظار النتيجة، لا يتم اعتماد الإصدار الجديد بناءً على استجابة قديمة.
- يحدد العقد طريقة إرجاع Geometry المحولة بعد المعايرة أو تعديلها: نموذج normalized كامل أو patch معرف رسميًا؛ لا يكفي تحديث area/length فقط عند تغير الإحداثيات.
- `ERROR` يمنع الاعتماد؛ `WARNING` يتم عرضه ولا يمنع الاعتماد إلا إذا كانت هناك قاعدة منفصلة للجاهزية للحساب.
- في حالة عدم الوصول إلى AI، يحفظ Backend التعديلات ويضبط `VALIDATION_PENDING` ويمنع الاعتماد حتى نجاح التحقق للإصدار الحالي.
- الاحتفاظ بـ Revision History وIDs ثابتة ضمن التحليل، مع IDs مميزة للعناصر التي يضيفها المهندس. أي re-analysis جديد يحتاج سياسة ربط العناصر عبر الإصدارات؛ لا نفترض ثبات IDs بين تحليلين مختلفين.
- تعديلات المهندس قد تستخدم لاحقًا كـ Feedback Dataset بعد المراجعة والموافقة المطلوبة؛ لا يتم إعادة تدريب الموديل تلقائيًا مع كل تعديل.

## 9. Multi-Page PDFs — One Analysis Per Page

**الأولوية: عالية — حسم النقطة المفتوحة في §9.**

- يكون `drawing.page` مطلوبًا لملفات PDF ويبدأ من 1.
- كل صفحة مختارة تحصل على Analysis Job مستقل، حتى إذا كانت عدة صفحات تشير إلى نفس الملف الأصلي.
- Backend يربط الصفحة بـ `drawingId` و`projectId` و`floorLevel` أو المعرف المناسب للمخطط.
- يحدد المهندس الصفحات المطلوبة ويستبعد الواجهات والقطاعات والتفاصيل غير المطلوبة للحصر. لا يُفترض أن كل صفحة تمثل دورًا مستقلًا.
- يمكن إعادة تحليل صفحة دون إعادة تحليل المستند بالكامل.
- إذا احتوت صفحة واحدة على أكثر من مخطط بمقاييس مختلفة، يتم تحديد منطقة التحليل أو طلب فصلها؛ لا يتم تطبيق مقياس واحد دون تحقق.
- تحليل المستند الكامل وربط الأدوار والعناصر عبر الصفحات امتداد مستقبلي، وليس متطلبًا للـ MVP.

## 10. Reliability, Security & Operational Rules

**الأولوية: عالية — تعديل §2 و§3 و§7.**

### 10.1 القيم الحالية والإعدادات المقترحة

| Setting | Initial value | Decision |
|---|---|---|
| Backend connection timeout | 2 s | قيمة مبدئية |
| Submit/status read timeout | 10 s | قيمة مبدئية |
| Validation read timeout | 15 s | قيمة مبدئية |
| Validation latency target | < 5 s | هدف وليس نتيجة اختبار |
| Polling | 3 s لأول دقيقة ثم 10 s | مع إمكانية ضبط الفترات |
| Retries | 3، backoff 2 / 8 / 30 s | احترام Retry-After وإضافة jitter عند الحاجة |
| Analysis timeout | 15 min | حد مبدئي لدورة تنفيذ التحليل، لا يشمل مراجعة المهندس |
| Concurrent jobs | 2 | قابل للتعديل بناءً على GPU benchmark |
| Presigned URL expiry | 60 min | قيمة مبدئية، مع آلية تجديد |
| Result retention | 24 h | يتطلب Persistent Storage |

تحدد هذه الإعدادات في configuration وليست ثوابت تعكس أداءً مقاسًا. لا يُفهم Analysis Timeout على أنه زمن المعالجة المتوقع.

### 10.2 Idempotency & URL Refresh

- نفس `requestId` ونفس الطلب المنطقي يعيدان نفس `aiJobId` ولا ينتجان مهمة إضافية.
- تعريف fingerprint من المدخلات الثابتة: معرف/نسخة الملف أو checksum، الصفحة، السياق، الخيارات وإصدار العقد؛ لا تشمل معاملات توقيع URL المتغيرة.
- اختلاف المدخلات الفعلية مع نفس `requestId` يعيد `409 DUPLICATE_REQUEST`.
- يجب السماح بتحديث روابط التوقيع المنتهية لنفس الملف ونفس مفاتيح المخرجات، دون إنشاء Job جديد. يلزم تعريف آلية واضحة، مثل إعادة إرسال الطلب المنطقي نفسه مع URLs محدثة ما دام مسموحًا بتحديث التنفيذ.
- إذا كانت المهمة انتهت نهائيًا بالفشل أو أُلغيت وتحتاج تشغيلًا جديدًا، ينشئ Backend محاولة تنفيذ جديدة بمعرف idempotency جديد مرتبط بالمهمة الأصلية، وفق سياسة إعادة محاولة محددة.
- تظل جهة واحدة مسؤولة عن retries على مستوى workflow، وهي Backend. أي استعادة داخل AI محدودة ولا تؤدي إلى مضاعفة غير منضبطة للمحاولات.

### 10.3 Cancellation & Late Results

- الإلغاء Best Effort؛ `DELETE` لا يضمن إيقاف GPU kernel فورًا.
- لا يتم قبول نتائج متأخرة لمهمة ألغيت أو تجاوزت timeout على أنها نتائج رسمية تلقائيًا.
- ربط النتيجة بالـ `requestId` و`aiJobId` والـ drawing/model version المناسبة، مع قواعد انتقال حالة تمنع إرجاع مهمة ملغاة إلى نجاح دون إجراء مقصود.
- `JOB_NOT_FOUND` يحتاج reconciliation وفق حالة الطلب وعمره، ولا يُعاد تشغيل كل مهمة مجهولة تلقائيًا دون التحقق من احتمالات التكرار.

### 10.4 File Access & Privacy

- السماح بالوصول إلى Storage endpoints المعتمدة فقط، مع التحقق من scheme/host/port وعدم السماح بإعادة التوجيه إلى مصادر غير موثوقة؛ الحماية من SSRF تشمل ضبط الشبكة ومنع الوصول إلى metadata endpoints.
- تقييد Presigned GET/PUT بالـ object والمهمة وطريقة HTTP المطلوبة، وعدم منح AI صلاحيات وصول عامة إلى ملفات المشاريع.
- عدم تسجيل API keys أو Presigned URLs أو محتوى المخططات في logs. استخدام `X-Request-Id` للربط بين السجلات.
- استخدام TLS في بيئة الإنتاج، بما في ذلك الاتصالات التي تحمل الأسرار والروابط، وتخزين الأسرار خارج repository مع إمكانية تدويرها.
- التحقق من MIME type ومحتوى الملف وحجمه والصفحة المطلوبة، وتحديد حدود حجم الملف وعدد الصفحات وحجم الـ raster وعدد العناصر والـ JSON بعد اختبارات الموارد.
- تنظيف الملفات المؤقتة بعد انتهاء المهمة أو إلغائها، مع آلية تنظيف بعد crashes. تظل نتائج التنفيذ خاضعة لفترة retention وسياسة الخصوصية.

### 10.5 Errors & Health

- الحفاظ على Problem Details (`application/problem+json`) مع `code` ثابت و`requestId` وربط logs. الأخطاء المرسلة للمستخدم لا تكشف أسرارًا أو stack traces.
- `429` / `503 BUSY` ترجع `Retry-After` عند امتلاء السعة، وBackend يحترمها ضمن deadline المهمة.
- `SCALE_NOT_DETECTED` يتحول من فشل التحليل إلى حالة Clarification كما في §5 من هذا الملف؛ يبقى فشل المعايرة غير الصالحة خطأً منفصلًا.
- الفصل بين Liveness وReadiness: الخدمة قد تكون حية بينما الموديل غير محمل أو غير جاهز. يُعاد `503` من readiness عند عدم الجاهزية.
- تسجيل مؤشرات زمن كل stage، حجم الملف، queue depth، CPU/GPU usage، VRAM، error rate، ومدة validation دون تسجيل محتوى المخطط أو روابط الوصول.

## 11. API Endpoints — Proposed v0.2

نحتفظ بالـ API major prefix `/v1` ما دام هذا Draft قبل التثبيت، مع رفع إصدار الـ Semantic Model المقترح إلى `1.1` والاتفاق على توافق المستهلكين. بعد اعتماد عقد منشور، أي تغيير غير متوافق يحتاج migration أو version جديد متفق عليه؛ رفع schemaVersion وحده لا يجعل التغيير متوافقًا.

| Method | Endpoint | Decision |
|---|---|---|
| POST | `/v1/analyses` | موجود — تحديث request/schema/artifacts/reliability |
| GET | `/v1/analyses/{aiJobId}` | موجود — status/result/artifact manifest |
| DELETE | `/v1/analyses/{aiJobId}` | موجود — تحديد cancellation semantics |
| POST | `/v1/validations` | موجود — model version + calibration/revalidation |
| GET | `/v1/health` | موجود — liveness |
| GET | `/v1/capabilities` | إضافة مقترحة — الإمكانيات المفعلة فعليًا |
| GET | `/v1/ready` | إضافة مقترحة — model readiness |

لا نضيف Quantity Takeoff أو Cost أو Carbon أو Waste أو What-If endpoints إلى AI Service في الـ MVP. لا نضيف Agentic Framework endpoints؛ تفاصيل الـ Orchestrator داخلية.

## 12. Development & Contract Testing

**تعديل §8.**

- نشر OpenAPI من FastAPI عند `/openapi.json`، وتحديد schemas صريحة للـ request/response والأخطاء عبر Pydantic أو آلية schema مكافئة.
- اعتماد JSON Schema موحد للـ Semantic Model وتحديث fixtures والـ Backend DTOs والـ stub بالتوازي.
- مراجعة `FEATURES.md` وقواعد `construction_rules` قبل التثبيت النهائي، خصوصًا الفصل بين geometry وmaterial وتصنيف الحالات التي تمنع الحصر.
- اختبار Presigned URLs محليًا عبر MinIO المقترح، مع التأكد من أن host المستخدم داخل الرابط قابل للوصول من AI container وأن التوقيع يبقى صالحًا.
- استكمال Contract Tests مشتركة، وليس الاكتفاء بعينة JSON واحدة.

### Acceptance Checklist

- [ ] نجاح submit → polling → result → engineer review.
- [ ] تكرار نفس الطلب يعيد `aiJobId` نفسه؛ اختلاف الطلب الحقيقي يعيد 409.
- [ ] تجديد الرابط المؤقت لا ينتج تحليلًا مكررًا.
- [ ] restart أثناء queued/running/completed مع استعادة الحالات والنتائج حسب السياسة.
- [ ] تجاوز سعة GPU يرجع BUSY دون تعطل الخدمة.
- [ ] cancel/timeout يمنع اعتماد late result.
- [ ] رفض صيغ الملفات غير المفعلة والملفات التالفة والمدخلات التي تتجاوز الحدود.
- [ ] PDF متعدد الصفحات: مهمة مستقلة لكل صفحة مختارة.
- [ ] غياب Scale لا يفشل الكشف؛ المعايرة مطلوبة قبل الحساب.
- [ ] التحويل بين الإحداثيات الأصلية والمعالجة صحيح بعد crop/rotation/resize.
- [ ] فصل Geometry عن المواد والتشطيبات وعدم افتراض معلومات غير ظاهرة.
- [ ] رفع processed canvas والتحقق من artifacts المطلوبة والاختيارية.
- [ ] تعديل المهندس يعيد Geometry Validation دون إعادة Detection.
- [ ] Validation قديمة لا تعتمد نسخة أحدث من النموذج.
- [ ] أخطاء Geometry الحرجة تمنع الاعتماد؛ البيانات الناقصة تمنع الحسابات المتأثرة.
- [ ] التحقق من Authentication وStorage URL allowlist وعدم تسجيل الأسرار.
- [ ] التحقق من توافق JSON Schema وDTOs والـ Backend stub والـ fixtures.
- [ ] اختبار الأداء على مخططات مصرية مختلفة وتحديد حدود الملفات والـ concurrency والموارد.

## 13. Cloud Infrastructure Impact

| Component | Responsibility | Scope |
|---|---|---|
| Angular Hosting | Web frontend | MVP |
| Spring Boot Runtime / CPU | Application API, workers, calculations | MVP |
| MySQL 8.4 | Business jobs, users, projects, versions, material data, results | MVP |
| Python / FastAPI Runtime | Drawing analysis and geometry validation | MVP |
| AI Execution Worker | Controlled inference and processing | MVP |
| GPU Runtime | Accelerate Computer Vision inference if benchmarks justify it | MVP candidate |
| Persistent AI State Storage | Execution state, idempotency and temporary results | MVP |
| S3-Compatible Object Storage | Original drawings and output artifacts | MVP |
| MinIO | Local development storage option | Proposed dev setup |
| Docker | Containerization | MVP |
| Private Network / Secrets / TLS | Service security | MVP |
| Monitoring & Logging | Performance and error monitoring | MVP |
| Redis / Celery | Distributed workers if needed | Future / scale-dependent |
| Kubernetes | Larger-scale orchestration | Future / not required |

لا يشترط وجود سيرفر منفصل لكل مكون من البداية. تحديد CPU/RAM/GPU/VRAM والتكلفة والمزود السحابي يتم بعد Benchmark للموديل النهائي، وعدد الطلبات المتزامنة، وأحجام المخططات الواقعية. لا توجد في هذا الملف مواصفات إنتاج نهائية أو نتائج أداء معتمدة.

## 14. Open Points — قرارات مقترحة لحسمها مع التيمين

| Open point in v0.1 | Proposed decision |
|---|---|
| TIFF | خارج MVP |
| Multi-page PDFs | One analysis per selected page |
| Finishes | Engineer / approved project defaults + Backend catalog |
| Default wall height | 3.0 m اقتراح فقط، يحتاج تأكيدًا قبل الحساب المتأثر |
| Arabic clarifications | `ar/en` + stable codes/fields for localization; optional text |
| AI execution persistence | SQLite + persistent volume for one replica, subject to team approval |
| Geometry schema version | `1.1` proposed, with explicit migration if needed |
| GPU concurrency / limits | Benchmark before setting production limits |
| OCR engine / final detection model | Under testing; no final selection required by this contract |

## 15. Final Approval Checklist — Draft v0.2

- [ ] اعتماد توزيع مسؤوليات Spring Boot وPython AI Service.
- [ ] الاتفاق على آلية تنفيذ وتخزين AI Jobs واستعادتها.
- [ ] تحديد formats/elements المدعومة فعليًا.
- [ ] فصل Geometry عن Materials & Finishes.
- [ ] إضافة Scale Calibration.
- [ ] تطوير Geometry Schema وCoordinate Transform.
- [ ] فصل Processed Canvas عن Clean 2D وOverlay.
- [ ] ربط Geometry Validation بإصدار النموذج.
- [ ] اعتماد One Analysis Per Page.
- [ ] تحديث Reliability & Security Rules.
- [ ] إضافة Capabilities وReadiness endpoints.
- [ ] اعتماد JSON Schema وOpenAPI وContract Tests مشتركة.
- [ ] تحديث وثيقة System Architecture وCloud Infrastructure بعد الاتفاق.

---

**ملاحظة المراجعة:** هذه التعديلات مبنية على مراجعة ملف `AI_API_CONTRACT.md` (Draft v0.1) ومقارنتها بالتصور الموحد المقترح لـ BINA. لم تتم مراجعة الكود الفعلي أو `FEATURES.md` في هذه المراجعة، ولم يتم تنفيذ أو اختبار هذه التعديلات بعد. الخيارات الإضافية مثل SQLite، صيغة التحويل 3×3، وإصدار schema `1.1` مقترحات فنية للاعتماد وليست قرارات مؤكدة من التيمين.
