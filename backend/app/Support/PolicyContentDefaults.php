<?php

namespace App\Support;

final class PolicyContentDefaults
{
    public static function pages(): array
    {
        return [
            [
                'policy_key' => 'privacy-policy',
                'eyebrow_ar' => 'الخصوصية والبيانات',
                'eyebrow_en' => 'Legal & Privacy',
                'title_ar' => 'سياسة الخصوصية',
                'title_en' => 'Privacy Policy',
                'intro_ar' => 'توضح هذه السياسة كيفية تعامل لؤطة هوم مع بياناتك الشخصية عند تصفح الموقع أو التواصل معنا أو إتمام طلب.',
                'intro_en' => 'This Privacy Policy explains how Lota Home handles personal information when you browse our website, contact us, or place an order.',
                'last_updated_at' => '2026-09-02',
                'sections_ar' => [
                    [
                        'title' => '1. نطاق هذه السياسة',
                        'paragraphs' => [
                            'تنطبق هذه السياسة على المعلومات التي يتم جمعها عبر موقع لؤطة هوم ووسائل خدمة العملاء المرتبطة به عند استخدامك للخدمات أو تقديم طلب.',
                            'لا تغطي هذه السياسة ممارسات المواقع أو الخدمات الخارجية، بما فيها مزودو الدفع، إذ تحكمها سياساتهم الخاصة.',
                        ],
                    ],
                    [
                        'title' => '2. البيانات التي قد نجمعها',
                        'paragraphs' => [
                            'نجمع البيانات التي نحتاج إليها بصورة معقولة لتقديم الخدمة التي تطلبينها.',
                        ],
                        'items' => [
                            'بيانات التواصل التي تقدمينها، مثل الاسم ورقم الهاتف والبريد الإلكتروني وعنوان التوصيل.',
                            'بيانات الطلب، بما فيها المنتجات التي تم شراؤها وتفضيلات التوصيل والتواصل المتعلق بطلبكِ.',
                            'الرسائل وأي معلومات أخرى ترسلينها إلينا طواعيةً عبر قنوات التواصل.',
                            'بيانات تقنية محدودة تنتج عن استخدام الموقع، مثل بيانات الجهاز أو المتصفح، إذا تم جمعها بواسطة الموقع أو مقدمي الخدمات الداعمين له.',
                        ],
                    ],
                    [
                        'title' => '3. كيفية استخدام البيانات',
                        'items' => [
                            'معالجة طلبكِ وتأكيده وتجهيزه وتوصيله.',
                            'التواصل معكِ بخصوص الطلب أو التوصيل أو حالة الدفع أو طلب خدمة العملاء.',
                            'الحفاظ على أمان الموقع وسلامة تشغيله ومنع إساءة الاستخدام والوفاء بالالتزامات القانونية المطبقة.',
                            'تحسين المنتجات والموقع وتجربة العملاء.',
                        ],
                    ],
                    [
                        'title' => '4. المدفوعات عبر الإنترنت',
                        'paragraphs' => [
                            'عند تفعيل المدفوعات الإلكترونية عبر Paymob، تتم معاملات البطاقات والمحافظ الإلكترونية من خلال تدفق دفع Paymob. وتخضع معالجة Paymob لبيانات الدفع لشروطه وممارسات الخصوصية الخاصة به، لذا ننصح بمراجعتها قبل استخدام طريقة دفع إلكترونية.',
                        ],
                    ],
                    [
                        'title' => '5. الحالات التي قد نشارك فيها البيانات',
                        'paragraphs' => [
                            'قد نشارك البيانات فقط عند الحاجة لتقديم الخدمة المطلوبة، بما في ذلك مع مزودي الدفع مثل Paymob وشركاء التوصيل ومقدمي الخدمات الداعمين للموقع أو التشغيل. وقد نفصح عن البيانات كذلك عندما يقتضي القانون ذلك أو لحماية حقوقنا أو عملائنا أو خدماتنا.',
                        ],
                    ],
                    [
                        'title' => '6. الأمان',
                        'paragraphs' => [
                            'نستخدم إجراءات إدارية وتقنية معقولة لحماية البيانات الشخصية. ومع ذلك، لا يمكن ضمان أن تكون أي وسيلة لنقل البيانات أو تخزينها عبر الإنترنت آمنة بصورة مطلقة.',
                        ],
                    ],
                    [
                        'title' => '7. الاحتفاظ بالبيانات',
                        'paragraphs' => [
                            'نحتفظ بالبيانات الشخصية للمدة اللازمة بصورة معقولة للأغراض الموضحة في هذه السياسة، بما في ذلك تنفيذ الطلب وخدمة العملاء وحفظ السجلات والالتزامات القانونية.',
                        ],
                    ],
                    [
                        'title' => '8. خياراتكِ وكيفية التواصل معنا',
                        'paragraphs' => [
                            'يمكنكِ التواصل معنا للاستفسار عن البيانات الشخصية المرتبطة بطلب أو لطلب تصحيح أو حذف متاح. وقد تخضع الطلبات لمتطلبات قانونية أو محاسبية أو تشغيلية أو أمنية. يرجى استخدام بيانات التواصل الظاهرة في صفحة تواصلي معنا.',
                        ],
                    ],
                    [
                        'title' => '9. تحديثات هذه السياسة',
                        'paragraphs' => [
                            'قد نحدّث هذه السياسة عند تغير خدماتنا أو المتطلبات القانونية. وستُنشر النسخة الحالية دائماً في هذه الصفحة مع تاريخ آخر تحديث.',
                        ],
                    ],
                ],
                'sections_en' => [
                    [
                        'title' => '1. Scope of this policy',
                        'paragraphs' => [
                            'This policy applies to information collected through the Lota Home website and its related customer-service channels when you use our services or place an order.',
                            'It does not cover the practices of third-party websites or services, including payment providers, which are governed by their own policies.',
                        ],
                    ],
                ],
                'sections_en' => [
                    [
                        'title' => '1. Scope of this policy',
                        'paragraphs' => [
                            'This policy applies to information collected through the Lota Home website and its related customer-service channels when you use our services or place an order.',
                            'It does not cover the practices of third-party websites or services, including payment providers, which are governed by their own policies.',
                        ],
                    ],
                    [
                        'title' => '2. Information we may collect',
                        'paragraphs' => [
                            'We collect information that is reasonably needed to provide the services you request.',
                        ],
                        'items' => [
                            'Contact information you provide, such as your name, mobile number, email address, and delivery address.',
                            'Order information, including purchased items, delivery preferences, and communication about your order.',
                            'Messages and other information you voluntarily send through our contact channels.',
                            'Limited technical information generated through use of the website, such as device or browser information, where it is collected by the website or its service providers.',
                        ],
                    ],
                    [
                        'title' => '3. How we use information',
                        'items' => [
                            'Process, confirm, fulfil, and deliver your order.',
                            'Contact you about your order, delivery, payment status, or customer-service request.',
                            'Maintain the security and proper operation of our website, prevent misuse, and meet applicable legal obligations.',
                            'Improve our products, website, and customer experience.',
                        ],
                    ],
                    [
                        'title' => '4. Online payments',
                        'paragraphs' => [
                            "When Paymob online payments are enabled, card and wallet payments are completed through Paymob's payment flow. Paymob's handling of payment information is governed by its own terms and privacy practices; please review those practices before choosing an online payment method.",
                        ],
                    ],
                    [
                        'title' => '5. When information may be shared',
                        'paragraphs' => [
                            'We may share information only when necessary to provide the requested service, including with payment providers such as Paymob, delivery partners, and service providers that support our website or operations. We may also disclose information where required by law or to protect our rights, customers, or services.',
                        ],
                    ],
                    [
                        'title' => '6. Security',
                        'paragraphs' => [
                            'We use reasonable administrative and technical measures to protect personal information. However, no method of transmitting or storing information online can be guaranteed to be completely secure.',
                        ],
                    ],
                    [
                        'title' => '7. Data retention',
                        'paragraphs' => [
                            'We keep personal information for as long as reasonably necessary for the purposes described in this policy, including order fulfilment, customer support, record keeping, and legal obligations.',
                        ],
                    ],
                    [
                        'title' => '8. Your choices and how to contact us',
                        'paragraphs' => [
                            'You may contact us to ask about the personal information associated with an order or to request an applicable correction or deletion. Requests may be subject to legal, accounting, operational, or security requirements. Please use the contact details shown on our Contact page.',
                        ],
                    ],
                    [
                        'title' => '9. Updates to this policy',
                        'paragraphs' => [
                            'We may update this policy when our services or legal requirements change. The current version will always be published on this page with its latest update date.',
                        ],
                    ],
                ],
            ],
            [
                'policy_key' => 'delivery-shipping-policy',
                'eyebrow_ar' => 'الطلبات والتوصيل',
                'eyebrow_en' => 'Orders & Delivery',
                'title_ar' => 'سياسة الشحن والتوصيل',
                'title_en' => 'Delivery & Shipping Policy',
                'intro_ar' => 'توضح هذه السياسة كيفية ترتيب توصيل الطلبات المقدمة عبر لؤطة هوم وما يمكنك توقعه قبل وصول طلبك إليك.',
                'intro_en' => 'This policy explains how delivery is arranged for orders placed through Lota Home and what you can expect before your order reaches you.',
                'last_updated_at' => '2026-09-02',
                'sections_ar' => [
                    [
                        'title' => '1. مناطق التوصيل وبيانات العنوان',
                        'paragraphs' => [
                            'تظهر مناطق التوصيل المتاحة وخياراته وأي رسوم مطبقة أثناء إتمام الشراء وفقاً للطلب وعنوان التوصيل الذي تقدمينه. يرجى إدخال بيانات اتصال وعنوان كاملة ودقيقة حتى نتمكن من معالجة طلبكِ.',
                        ],
                    ],
                    [
                        'title' => '2. المدة التقديرية للتوصيل',
                        'paragraphs' => [
                            'تبدأ تقديرات التوصيل بعد تأكيد الطلب، وهي إرشادية وليست موعد وصول مضموناً.',
                        ],
                        'items' => [
                            'القاهرة والجيزة: من 2 إلى 4 أيام عمل تقريباً.',
                            'باقي المناطق: من 3 إلى 5 أيام عمل تقريباً.',
                        ],
                    ],
                    [
                        'title' => '3. رسوم التوصيل',
                        'paragraphs' => [
                            'تظهر رسوم التوصيل، إن وجدت، أثناء إتمام الشراء قبل تأكيد الطلب. وقد تختلف الرسوم بحسب وجهة التوصيل وتفاصيل الطلب.',
                        ],
                    ],
                    [
                        'title' => '4. معالجة الطلب وتأكيده',
                        'paragraphs' => [
                            'قد نتواصل معكِ للتحقق من بيانات الطلب أو التوصيل عند الحاجة قبل الشحن. يرجى إبقاء رقم الهاتف المقدم مع الطلب متاحاً حتى يمكن حل أي استفسارات متعلقة بالتوصيل بسرعة.',
                        ],
                    ],
                    [
                        'title' => '5. محاولات التوصيل والتعديلات',
                        'paragraphs' => [
                            'إذا تعذر التوصيل بسبب عدم دقة العنوان أو بيانات الاتصال أو عدم توافر المستلم، فقد نحتاج إلى التواصل معكِ لترتيب الخطوة التالية. تواصلي معنا في أقرب وقت إذا احتجتِ إلى تصحيح بيانات التوصيل بعد تقديم الطلب.',
                        ],
                    ],
                    [
                        'title' => '6. التأخيرات الخارجة عن إرادتنا',
                        'paragraphs' => [
                            'قد تتأثر مدة التوصيل بعوامل خارجة عن إرادتنا، مثل الأحوال الجوية أو العطلات الرسمية أو قدرة شركة الشحن أو ظروف تشغيلية أخرى. وسنعمل على إبقائكِ على اطلاع عند معرفة وجود تأخير مؤثر.',
                        ],
                    ],
                    [
                        'title' => '7. الاستفسارات والتحديثات',
                        'paragraphs' => [
                            'للحصول على مساعدة بشأن طلب أو توصيل، يرجى استخدام بيانات التواصل في صفحة تواصلي معنا. وقد نحدّث هذه السياسة من وقت لآخر؛ وستنشر أحدث نسخة هنا مع تاريخ آخر تحديث.',
                        ],
                    ],
                ],
                'sections_en' => [
                    [
                        'title' => '1. Delivery areas and address details',
                        'paragraphs' => [
                            'Available delivery areas, delivery options, and any applicable fees are shown during checkout based on the order and the delivery address you provide. Please enter complete and accurate contact and address details so we can process your order.',
                        ],
                    ],
                    [
                        'title' => '2. Estimated delivery times',
                        'paragraphs' => [
                            'Delivery estimates begin after an order is confirmed and are provided as guidance, not a guaranteed arrival time.',
                        ],
                        'items' => [
                            'Cairo and Giza: approximately 2–4 business days.',
                            'Other locations: approximately 3–5 business days.',
                        ],
                    ],
                    [
                        'title' => '3. Delivery fees',
                        'paragraphs' => [
                            'The delivery fee, if applicable, is displayed at checkout before you complete your order. Fees may vary depending on the delivery destination and the details of the order.',
                        ],
                    ],
                    [
                        'title' => '4. Order processing and confirmation',
                        'paragraphs' => [
                            'We may contact you to verify order or delivery details when needed before dispatch. Please keep the phone number provided with the order available so delivery-related questions can be resolved promptly.',
                        ],
                    ],
                    [
                        'title' => '5. Delivery attempts and changes',
                        'paragraphs' => [
                            'If delivery cannot be completed because the address or contact details are inaccurate, or the recipient is unavailable, we may need to contact you to arrange the next step. Contact us as soon as possible if you need to correct delivery details after placing an order.',
                        ],
                    ],
                    [
                        'title' => '6. Delays outside our control',
                        'paragraphs' => [
                            'Delivery times can be affected by factors outside our control, including weather, public holidays, courier capacity, or other operational circumstances. We will work to keep you informed when a material delay is known.',
                        ],
                    ],
                    [
                        'title' => '7. Questions and updates',
                        'paragraphs' => [
                            'For help with an order or delivery, please use the contact details on our Contact page. We may update this policy from time to time; the latest version will be published here with its update date.',
                        ],
                    ],
                ],
            ],
        ];
    }
}
