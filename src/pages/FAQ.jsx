import React, { useState } from 'react';
import { ChevronDown, MessageCircle } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function FAQ() {
  const [openIndex, setOpenIndex] = useState(0);

  const faqs = [
    {
      question: "Is ShareBite free for NGOs and Donors?",
      answer: "Yes, ShareBite is 100% free and open-source for community relief. Our mission is to eliminate barriers between food surplus and families facing hunger."
    },
    {
      question: "What types of food can be donated on the platform?",
      answer: "You can post unserved banquet catering food, bakery pastries, fresh agricultural produce, and sealed packaged groceries. Food must be safe, wholesome, and stored under proper hygiene temperatures."
    },
    {
      question: "How does the AI photo scanner work?",
      answer: "When posting a donation, uploading a food photo sends it to our vision pipeline which estimates the food category, suggests a descriptive title, and approximates serving counts to minimize manual typing."
    },
    {
      question: "How does ShareBite fit into a Cloud Computing architecture?",
      answer: "ShareBite uses a 100% serverless cloud architecture on AWS. The React frontend is hosted directly on Amazon S3 static website hosting, connecting via Amazon API Gateway to AWS Lambda functions, with data stored in Amazon DynamoDB, images in private S3 buckets, and alerts powered by Amazon SNS."
    },
    {
      question: "Who coordinates pickup and transportation?",
      answer: "Recipient shelters or authorized community volunteers coordinate directly with the donor using the contact phone and address specified on the listing."
    }
  ];

  const toggleFAQ = (index) => {
    setOpenIndex(openIndex === index ? null : index);
  };

  return (
    <div className="max-w-3xl mx-auto mt-8 px-4 pb-20">
      <div className="text-center mb-12">
        <h1 className="text-4xl font-extrabold text-green-700 mb-4">Frequently Asked Questions</h1>
        <p className="text-xl text-gray-600">Everything you need to know about the ShareBite platform.</p>
      </div>

      <div className="space-y-4">
        {faqs.map((faq, index) => (
          <div
            key={index}
            className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden transition-all duration-300 hover:shadow-md"
          >
            <button
              onClick={() => toggleFAQ(index)}
              className="w-full px-6 py-5 flex justify-between items-center text-left focus:outline-none"
            >
              <h3 className="text-base md:text-lg font-bold text-gray-800">{faq.question}</h3>
              <ChevronDown
                className={`w-5 h-5 text-green-600 transition-transform duration-300 flex-shrink-0 ml-4 ${
                  openIndex === index ? 'transform rotate-180' : ''
                }`}
              />
            </button>

            {openIndex === index && (
              <div className="px-6 pb-5 text-gray-600 text-sm leading-relaxed border-t border-gray-50 pt-3">
                <p>{faq.answer}</p>
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Contact prompt card */}
      <div className="mt-12 bg-green-50 rounded-3xl p-8 text-center border border-green-100">
        <MessageCircle className="w-10 h-10 text-green-600 mx-auto mb-3" />
        <h3 className="text-xl font-bold text-gray-800 mb-1">Still have questions?</h3>
        <p className="text-gray-600 text-sm mb-6">Our team is happy to assist with onboarding or technical queries.</p>
        <Link
          to="/contact"
          className="bg-green-600 text-white px-8 py-3 rounded-full font-bold hover:bg-green-700 transition shadow inline-block text-sm"
        >
          Contact Our Team
        </Link>
      </div>
    </div>
  );
}
